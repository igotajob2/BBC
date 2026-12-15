import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Newspaper, Send, CheckCircle } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const subscriptionSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().optional(),
  address: z.string().min(5, 'Please enter your full address'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zip_code: z.string().min(5, 'ZIP code is required'),
  subscription_type: z.string(),
  edition_preference: z.string(),
  delivery_method: z.string(),
  duration_months: z.number().min(1).max(24),
  notes: z.string().optional(),
});

type SubscriptionFormData = z.infer<typeof subscriptionSchema>;

const plans = [
  { value: 'daily', label: 'Daily Edition', price: '$9.99/mo', description: 'Every weekday edition delivered' },
  { value: 'weekend', label: 'Weekend Edition', price: '$4.99/mo', description: 'Saturday & Sunday editions' },
  { value: 'full', label: 'Full Access', price: '$14.99/mo', description: 'All editions including specials' },
];

const editions = [
  { value: 'morning', label: 'Morning Edition' },
  { value: 'evening', label: 'Evening Edition' },
  { value: 'both', label: 'Both Editions' },
];

const deliveryMethods = [
  { value: 'digital', label: 'Digital Only (PDF/PNG)' },
  { value: 'print', label: 'Print Delivery' },
  { value: 'both', label: 'Print + Digital' },
];

export default function SubscribeNewspaper() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zip_code: '',
      subscription_type: 'daily',
      edition_preference: 'morning',
      delivery_method: 'digital',
      duration_months: 1,
      notes: '',
    },
  });

  const selectedPlan = plans.find(p => p.value === form.watch('subscription_type'));

  const onSubmit = async (data: SubscriptionFormData) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('newspaper_subscriptions')
        .insert({
          full_name: data.full_name,
          email: data.email,
          phone: data.phone || null,
          address: data.address,
          city: data.city,
          state: data.state,
          zip_code: data.zip_code,
          subscription_type: data.subscription_type,
          edition_preference: data.edition_preference,
          delivery_method: data.delivery_method,
          duration_months: data.duration_months,
          notes: data.notes || null,
        });

      if (error) throw error;
      setSubmitted(true);
    } catch (error: any) {
      toast({
        title: 'Subscription failed',
        description: error.message || 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Layout>
        <Helmet>
          <title>Subscription Confirmed - The Washington Post</title>
        </Helmet>
        <div className="container mx-auto px-4 py-16 max-w-lg text-center">
          <div className="p-4 bg-primary/10 rounded-full w-fit mx-auto mb-6">
            <CheckCircle className="h-12 w-12 text-primary" />
          </div>
          <h1 className="font-headline text-3xl font-bold mb-3">Subscription Order Received!</h1>
          <p className="text-muted-foreground mb-6">
            Thank you for subscribing to The Washington Post. Our team will review your order and reach out to confirm delivery details.
          </p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => navigate('/newspapers')}>Browse Editions</Button>
            <Button variant="outline" onClick={() => navigate('/')}>Go Home</Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Helmet>
        <title>Subscribe to The Washington Post - Newspaper Delivery</title>
        <meta name="description" content="Subscribe to The Washington Post newspaper. Choose from daily, weekend, or full access plans with print or digital delivery." />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <div className="p-3 bg-primary/10 rounded-full w-fit mx-auto mb-4">
            <Newspaper className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-headline text-3xl md:text-4xl font-bold mb-2">Subscribe to Our Newspaper</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Get The Washington Post delivered to you. Choose your preferred plan, edition, and delivery method.
          </p>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {plans.map((plan) => (
            <Card
              key={plan.value}
              className={`cursor-pointer transition-all ${
                form.watch('subscription_type') === plan.value
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'hover:border-primary/50'
              }`}
              onClick={() => form.setValue('subscription_type', plan.value)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{plan.label}</CardTitle>
                  {plan.value === 'full' && <Badge>Best Value</Badge>}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">{plan.price}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Personal Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="full_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name *</FormLabel>
                        <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email *</FormLabel>
                        <FormControl><Input type="email" placeholder="john@example.com" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl><Input placeholder="(555) 123-4567" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Delivery Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street Address *</FormLabel>
                      <FormControl><Input placeholder="123 Main Street" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City *</FormLabel>
                        <FormControl><Input placeholder="Washington" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State *</FormLabel>
                        <FormControl><Input placeholder="DC" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="zip_code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ZIP Code *</FormLabel>
                        <FormControl><Input placeholder="20001" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Subscription Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="edition_preference"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Edition Preference</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {editions.map(e => (
                              <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="delivery_method"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Method</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {deliveryMethods.map(d => (
                              <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="duration_months"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration (months)</FormLabel>
                        <Select onValueChange={(v) => field.onChange(parseInt(v))} value={String(field.value)}>
                          <FormControl>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1">1 Month</SelectItem>
                            <SelectItem value="3">3 Months</SelectItem>
                            <SelectItem value="6">6 Months</SelectItem>
                            <SelectItem value="12">12 Months</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Any special delivery instructions..." rows={3} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Summary */}
            {selectedPlan && (
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-lg">{selectedPlan.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {form.watch('delivery_method') === 'digital' ? 'Digital' : form.watch('delivery_method') === 'print' ? 'Print' : 'Print + Digital'} •{' '}
                        {form.watch('duration_months')} month{form.watch('duration_months') > 1 ? 's' : ''}
                      </p>
                    </div>
                    <p className="text-2xl font-bold text-primary">{selectedPlan.price}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting} className="flex-1 md:flex-none" size="lg">
                {isSubmitting ? 'Submitting...' : (
                  <><Send className="mr-2 h-4 w-4" />Place Subscription Order</>
                )}
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={() => navigate('/')}>Cancel</Button>
            </div>
          </form>
        </Form>
      </div>
    </Layout>
  );
}
