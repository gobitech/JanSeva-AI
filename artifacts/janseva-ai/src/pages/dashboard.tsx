import { useEffect, useState, useRef } from 'react';
import { useParams } from 'wouter';
import { useLanguage } from '@/lib/i18n';
import { formatCurrency } from '@/lib/utils';
import { 
  useGetDashboardSummary, 
  useMatchSchemes,
  useGetRegionalStats,
  useGetProfile
} from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { IndianRupee, Sparkles, AlertCircle, ArrowRight, ShieldCheck, CheckCircle2, TrendingUp, Users, FileCheck2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { SchemeMatch } from '@workspace/api-client-react/src/generated/api.schemas';

export default function Dashboard() {
  const { profileId } = useParams<{ profileId: string }>();
  const { t, language } = useLanguage();
  const [matchingStatus, setMatchingStatus] = useState<'idle' | 'matching' | 'done'>('idle');
  const [matches, setMatches] = useState<SchemeMatch[]>([]);
  
  // Queries
  const { data: profile } = useGetProfile(profileId || '', { 
    query: { enabled: !!profileId } 
  });
  
  const { data: summary, refetch: refetchSummary } = useGetDashboardSummary(profileId || '', {
    query: { enabled: !!profileId }
  });

  const { data: regionalStats } = useGetRegionalStats({
    query: { enabled: true }
  });

  const matchSchemes = useMatchSchemes();
  const matchRunRef = useRef(false);

  // Auto-run match on mount if not done yet
  useEffect(() => {
    if (!profileId || matchRunRef.current || matchingStatus !== 'idle') return;
    
    matchRunRef.current = true;
    setMatchingStatus('matching');
    
    // Slight delay for effect
    setTimeout(() => {
      matchSchemes.mutate({
        data: { profileId, language: language as any }
      }, {
        onSuccess: (data) => {
          setMatches(data.matches);
          setMatchingStatus('done');
          refetchSummary(); // refresh summary to get new total potential
        },
        onError: () => {
          setMatchingStatus('idle'); // retry
        }
      });
    }, 1500);
  }, [profileId, language, matchSchemes, refetchSummary, matchingStatus]);

  const unclaimedAmount = summary?.unclaimedAmount || 0;
  
  return (
    <div className="space-y-8 pb-12 animate-slide-up">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-end justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            {t('dashboard')} 
            {profile && <span className="text-muted-foreground text-2xl font-normal">/ {profile.fullName}</span>}
          </h1>
          <p className="text-muted-foreground mt-1">{t('tagline')}</p>
        </div>
        
        {matchingStatus === 'idle' && (
          <Button onClick={() => setMatchingStatus('matching')} size="lg" className="shadow-lg hover:shadow-xl transition-all">
            <Sparkles className="w-5 h-5 mr-2" />
            {t('run_match')}
          </Button>
        )}
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 lg:col-span-2 border-none bg-gradient-to-br from-primary/10 via-primary/5 to-background shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <IndianRupee className="w-48 h-48" />
          </div>
          <CardContent className="p-8 md:p-10 relative z-10 flex flex-col justify-center h-full">
            <p className="text-lg font-medium text-muted-foreground mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              {t('unclaimed_nearby')}
            </p>
            <div className="text-5xl md:text-7xl font-display font-bold text-foreground tracking-tighter tabular-nums">
              {formatCurrency(unclaimedAmount)}
            </div>
            
            {matchingStatus === 'matching' && (
              <div className="mt-8 space-y-3">
                <div className="flex justify-between text-sm font-medium text-primary">
                  <span>{t('matching_progress')}</span>
                  <span className="animate-pulse">AI Running</span>
                </div>
                <div className="h-2 w-full bg-primary/20 rounded-full overflow-hidden relative">
                  <div className="absolute inset-0 bg-primary w-1/2 rounded-full animate-progress" />
                </div>
              </div>
            )}
            
            {matchingStatus === 'done' && (
              <div className="mt-8 flex items-center gap-3 text-sm font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-2 rounded-lg w-fit">
                <CheckCircle2 className="w-5 h-5" />
                Analysis Complete. Found {matches.length} schemes.
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
          <Card className="shadow-sm">
            <CardContent className="p-6 flex flex-col justify-center h-full">
              <p className="text-sm font-medium text-muted-foreground mb-1">{t('total_matches')}</p>
              <div className="text-3xl font-display font-bold">
                {summary?.totalMatches || 0}
              </div>
              <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Potential value: {formatCurrency(summary?.totalPotentialBenefit || 0)}
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-6 flex flex-col justify-center h-full">
              <p className="text-sm font-medium text-muted-foreground mb-1">{t('active_applications')}</p>
              <div className="text-3xl font-display font-bold">
                {(summary?.appliedCount || 0) + (summary?.pendingCount || 0)}
              </div>
              <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {summary?.approvedCount || 0} Approved
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Match Results */}
      {matchingStatus === 'done' && matches.length > 0 && (
        <div className="space-y-6 pt-4 animate-slide-up stagger-2">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-2xl font-display font-semibold">Recommended for you</h2>
            <Badge variant="secondary" className="text-sm px-3 py-1">Top Matches</Badge>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {matches.map((match, i) => (
              <Card key={match.schemeId} className={`flex flex-col h-full hover:shadow-xl transition-shadow border-t-4 border-t-primary animate-slide-up stagger-${(i%5)+1}`}>
                <CardHeader>
                  <div className="flex justify-between items-start mb-3 gap-2">
                    <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 shrink-0">
                      {match.matchAccuracy}% Match
                    </Badge>
                    <div className="text-right text-sm font-medium text-muted-foreground truncate">
                      {match.ministry}
                    </div>
                  </div>
                  <CardTitle className="text-xl line-clamp-2 leading-tight" title={match.schemeName}>
                    {match.schemeName}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="bg-muted/30 p-4 rounded-xl mb-4 border border-border/50">
                    <p className="text-sm text-foreground/80 leading-relaxed">
                      {match.explanation}
                    </p>
                  </div>
                  {/* Required Identity & Documents: pulled from the scheme's
                      eligibilityCriteria.requiredDocuments (set server-side in
                      matchSchemes.ts from the schemesTable JSONB column) so the
                      citizen knows what to have ready before they apply. */}
                  {match.requiredDocuments.length > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Required Identity &amp; Documents
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {match.requiredDocuments.map((doc: string) => (
                          <span
                            key={doc}
                            className="bg-blue-50 text-blue-700 border border-blue-100 rounded-md text-xs px-2 py-1"
                          >
                            {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-primary font-bold text-xl mt-auto pt-2">
                    <IndianRupee className="w-5 h-5" />
                    {formatCurrency(match.estimatedBenefit)}
                    <span className="text-xs font-normal text-muted-foreground uppercase tracking-wider ml-1">Est. Benefit</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 pb-6 px-6">
                  <Button className="w-full" variant="secondary" asChild>
                    <a href={`/applications/${profileId}`} className="group">
                      {t('apply_now')}
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Regional Stats */}
      {regionalStats && regionalStats.length > 0 && (
        <Card className="shadow-md overflow-hidden mt-8 animate-slide-up stagger-3">
          <CardHeader className="bg-muted/20 border-b">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Users className="w-5 h-5 text-primary" />
              {t('regional_distribution')}
            </CardTitle>
            <CardDescription>Welfare funds distributed across key states this year</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalStats} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <XAxis 
                  dataKey="state" 
                  tick={{ fontSize: 12 }} 
                  interval={0} 
                  angle={-45} 
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  tickFormatter={(val) => `₹${val/10000000}Cr`}
                  width={80}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                />
                <Bar dataKey="fundDistributed" radius={[4, 4, 0, 0]}>
                  {regionalStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
