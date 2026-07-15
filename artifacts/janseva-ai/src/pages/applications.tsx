import { useParams } from 'wouter';
import { useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { 
  useListApplications, 
  useUpdateApplicationStatus,
  useSubmitApplicationToPortal,
  getListApplicationsQueryKey
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { CheckCircle2, Clock, FileText, ArrowRight, Activity, CalendarDays, Send, ShieldAlert, Copy } from 'lucide-react';
import type { ApplicationStatusUpdateStatus, ApplicationWithScheme } from '@workspace/api-client-react/src/generated/api.schemas';
import { format } from 'date-fns';

export default function Applications() {
  const { profileId } = useParams<{ profileId: string }>();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [consentTarget, setConsentTarget] = useState<ApplicationWithScheme | null>(null);
  
  const { data: applications, isLoading } = useListApplications(
    { profileId: profileId || '' },
    { query: { enabled: !!profileId } }
  );

  const updateStatus = useUpdateApplicationStatus();
  const submitToPortal = useSubmitApplicationToPortal();

  const handleConfirmPortalSubmit = () => {
    if (!consentTarget) return;
    submitToPortal.mutate({
      id: consentTarget.id,
      data: { consent: true }
    }, {
      onSuccess: (data) => {
        setConsentTarget(null);
        queryClient.invalidateQueries({
          queryKey: getListApplicationsQueryKey({ profileId: profileId || '' })
        });
        toast({
          title: t('portal_submitted'),
          description: `${t('tracking_reference')}: ${data.trackingReference}`,
        });
      },
      onError: () => {
        toast({
          title: t('portal_submit_failed'),
          variant: 'destructive',
        });
      }
    });
  };

  const handleAdvanceStatus = (appId: string, currentStatus: string) => {
    let nextStatus: ApplicationStatusUpdateStatus = 'pending';
    if (currentStatus === 'applied') nextStatus = 'pending';
    if (currentStatus === 'pending') nextStatus = 'approved';
    if (currentStatus === 'approved') return; // Cannot advance past approved

    updateStatus.mutate({
      id: appId,
      data: { status: nextStatus }
    }, {
      onSuccess: () => {
        // Invalidate the applications list
        queryClient.invalidateQueries({
          queryKey: getListApplicationsQueryKey({ profileId: profileId || '' })
        });
      }
    });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'applied': return { color: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300', icon: FileText, label: t('status_applied'), step: 1 };
      case 'pending': return { color: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300', icon: Clock, label: t('status_pending'), step: 2 };
      case 'approved': return { color: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300', icon: CheckCircle2, label: t('status_approved'), step: 3 };
      default: return { color: 'bg-gray-100 text-gray-800', icon: Activity, label: status, step: 0 };
    }
  };

  return (
    <div className="space-y-8 animate-slide-up pb-12">
      <div>
        <h1 className="text-3xl font-display font-bold flex items-center gap-3">
          <FileText className="w-8 h-8 text-primary" />
          {t('applications')}
        </h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-lg">
          Track the status of schemes you've applied for. We keep you updated every step of the way.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : applications && applications.length > 0 ? (
        <div className="space-y-6">
          {applications.map((app, i) => {
            const statusConfig = getStatusConfig(app.status);
            const StatusIcon = statusConfig.icon;
            
            return (
              <Card key={app.id} className={`overflow-hidden border-l-4 animate-slide-up stagger-${(i%5)+1} ${app.status === 'approved' ? 'border-l-emerald-500' : app.status === 'pending' ? 'border-l-amber-500' : 'border-l-blue-500'}`}>
                <div className="flex flex-col md:flex-row">
                  <div className="flex-1 p-6 md:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                      <Badge variant="outline" className={`px-3 py-1 font-medium ${statusConfig.color} border`}>
                        <StatusIcon className="w-4 h-4 mr-2" />
                        {statusConfig.label}
                      </Badge>
                      <div className="text-sm text-muted-foreground flex items-center">
                        <CalendarDays className="w-4 h-4 mr-1" />
                        Updated {format(new Date(app.statusUpdatedAt), 'MMM dd, yyyy')}
                      </div>
                    </div>
                    
                    <h3 className="text-xl md:text-2xl font-display font-semibold mb-2">{app.schemeName}</h3>
                    
                    <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm">
                      <div className="flex items-center text-muted-foreground">
                        <span className="font-semibold text-foreground mr-2">Ministry:</span> {app.ministry}
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <span className="font-semibold text-foreground mr-2">Est. Benefit:</span> 
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">{formatCurrency(app.estimatedBenefit)}</span>
                      </div>
                    </div>

                    {app.trackingReference ? (
                      <div className="mt-4 flex items-center gap-2 text-sm bg-primary/5 border border-primary/20 rounded-lg px-3 py-2 w-fit">
                        <ShieldAlert className="w-4 h-4 text-primary shrink-0" />
                        <span className="text-muted-foreground">{t('tracking_reference')}:</span>
                        <span className="font-mono font-semibold text-primary">{app.trackingReference}</span>
                        <button
                          type="button"
                          onClick={() => navigator.clipboard.writeText(app.trackingReference!)}
                          className="text-muted-foreground hover:text-primary transition-colors"
                          aria-label="Copy tracking reference"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => setConsentTarget(app)}
                      >
                        <Send className="w-3.5 h-3.5 mr-2" />
                        {t('submit_to_portal')}
                      </Button>
                    )}
                  </div>

                  {/* Status Timeline Area */}
                  <div className="bg-muted/30 p-6 md:p-8 md:w-1/3 flex flex-col justify-center border-t md:border-t-0 md:border-l">
                    <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                      
                      {/* Step 1: Applied */}
                      <div className="relative flex items-center justify-between md:justify-center">
                        <div className="md:w-1/2 md:pr-4 md:text-right hidden md:block">
                          <span className="text-sm font-medium text-muted-foreground">Application submitted</span>
                        </div>
                        <div className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${statusConfig.step >= 1 ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20' : 'border-muted bg-background text-muted-foreground'} transition-colors`}>
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="ml-4 md:w-1/2 md:pl-4 md:hidden">
                          <span className="text-sm font-medium">Applied</span>
                        </div>
                        <div className="md:w-1/2 md:pl-4 hidden md:block" />
                      </div>

                      {/* Step 2: Pending */}
                      <div className="relative flex items-center justify-between md:justify-center">
                        <div className="md:w-1/2 md:pr-4 md:text-right hidden md:block">
                          <span className="text-sm font-medium text-muted-foreground">Under review</span>
                        </div>
                        <div className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${statusConfig.step >= 2 ? 'border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-500/20' : 'border-muted bg-background text-muted-foreground'} transition-colors`}>
                          <Clock className="w-4 h-4" />
                        </div>
                        <div className="ml-4 md:w-1/2 md:pl-4 md:hidden">
                          <span className="text-sm font-medium">Pending Review</span>
                        </div>
                        <div className="md:w-1/2 md:pl-4 hidden md:block" />
                      </div>

                      {/* Step 3: Approved */}
                      <div className="relative flex items-center justify-between md:justify-center">
                        <div className="md:w-1/2 md:pr-4 md:text-right hidden md:block">
                          <span className="text-sm font-medium text-muted-foreground">Funds sanctioned</span>
                        </div>
                        <div className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${statusConfig.step >= 3 ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm shadow-emerald-500/20' : 'border-muted bg-background text-muted-foreground'} transition-colors`}>
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div className="ml-4 md:w-1/2 md:pl-4 md:hidden">
                          <span className="text-sm font-medium">Approved</span>
                        </div>
                        <div className="md:w-1/2 md:pl-4 hidden md:block" />
                      </div>
                      
                    </div>
                    
                    {app.status !== 'approved' && (
                      <div className="mt-8 text-center">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => handleAdvanceStatus(app.id, app.status)}
                          disabled={updateStatus.isPending}
                        >
                          {t('update_status')} <ArrowRight className="w-3 h-3 ml-2" />
                        </Button>
                        <p className="text-xs text-muted-foreground mt-2">(Demo: advance workflow)</p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-dashed border-2 bg-muted/10 p-12 text-center">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-10 h-10 text-muted-foreground/50" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No applications yet</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">{t('no_applications')}</p>
          <Button asChild>
            <a href={`/dashboard/${profileId}`}>Go to Dashboard</a>
          </Button>
        </Card>
      )}

      <Dialog open={!!consentTarget} onOpenChange={(open) => !open && setConsentTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              {t('portal_consent_title')}
            </DialogTitle>
            <DialogDescription className="pt-2 space-y-3 text-sm">
              <span className="block">
                {t('portal_consent_body')} <span className="font-semibold text-foreground">{consentTarget?.schemeName}</span>.
              </span>
              <span className="block bg-muted/50 border rounded-lg p-3 text-xs text-muted-foreground">
                {t('portal_consent_disclaimer')}
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setConsentTarget(null)} disabled={submitToPortal.isPending}>
              {t('cancel')}
            </Button>
            <Button onClick={handleConfirmPortalSubmit} disabled={submitToPortal.isPending}>
              {submitToPortal.isPending ? t('submitting') : t('portal_consent_confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
