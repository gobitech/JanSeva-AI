import { useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Landmark, Loader2, Plus, ExternalLink, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  useListSchemes,
  useCreateScheme,
  getListSchemesQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

const emptyForm = {
  name: '',
  ministry: '',
  description: '',
  applicationUrl: '',
  maxIncome: '',
  minAge: '',
  maxAge: '',
  genders: '',
  castes: '',
  occupations: '',
  disabled: false,
};

export default function Schemes() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: schemes, isLoading } = useListSchemes();
  const createScheme = useCreateScheme();

  const [form, setForm] = useState(emptyForm);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const toArray = (value: string) =>
    value
      .split(',')
      .map((v) => v.trim().toLowerCase())
      .filter((v) => v.length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const eligibilityCriteria: Record<string, unknown> = {};
    if (form.maxIncome) eligibilityCriteria.maxIncome = Number(form.maxIncome);
    if (form.minAge) eligibilityCriteria.minAge = Number(form.minAge);
    if (form.maxAge) eligibilityCriteria.maxAge = Number(form.maxAge);
    if (form.genders) eligibilityCriteria.gender = toArray(form.genders);
    if (form.castes) eligibilityCriteria.caste = toArray(form.castes);
    if (form.occupations) eligibilityCriteria.occupation = toArray(form.occupations);
    if (form.disabled) eligibilityCriteria.disabled = true;

    createScheme.mutate(
      {
        data: {
          name: form.name,
          ministry: form.ministry,
          description: form.description,
          applicationUrl: form.applicationUrl,
          eligibilityCriteria,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSchemesQueryKey() });
          toast({ title: t('scheme_created') });
          setForm(emptyForm);
        },
        onError: () => {
          toast({ title: 'Could not add scheme', variant: 'destructive' });
        },
      },
    );
  };

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8 animate-slide-up">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-bold tracking-tight">{t('manage_schemes')}</h1>
        </div>
      </div>

      <Card className="border-2 shadow-lg">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle className="text-xl">{t('add_new_scheme')}</CardTitle>
            <CardDescription>{t('add_scheme_subtitle')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="name">{t('scheme_name')}</Label>
                <Input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="h-12"
                  data-testid="input-scheme-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ministry">{t('ministry')}</Label>
                <Input
                  id="ministry"
                  name="ministry"
                  value={form.ministry}
                  onChange={handleChange}
                  required
                  className="h-12"
                  data-testid="input-scheme-ministry"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="applicationUrl">{t('application_url')}</Label>
                <Input
                  id="applicationUrl"
                  name="applicationUrl"
                  type="url"
                  value={form.applicationUrl}
                  onChange={handleChange}
                  required
                  className="h-12"
                  placeholder="https://..."
                  data-testid="input-scheme-url"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">{t('description')}</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={3}
                  data-testid="input-scheme-description"
                />
              </div>
            </div>

            <div className="border-t pt-6 space-y-4">
              <div>
                <h3 className="font-semibold">{t('eligibility_criteria')}</h3>
                <p className="text-sm text-muted-foreground">{t('eligibility_subtitle')}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="maxIncome">{t('max_income_yearly')}</Label>
                  <Input
                    id="maxIncome"
                    name="maxIncome"
                    type="number"
                    value={form.maxIncome}
                    onChange={handleChange}
                    className="h-12"
                    data-testid="input-scheme-max-income"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="minAge">{t('min_age')}</Label>
                    <Input
                      id="minAge"
                      name="minAge"
                      type="number"
                      value={form.minAge}
                      onChange={handleChange}
                      className="h-12"
                      data-testid="input-scheme-min-age"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxAge">{t('max_age')}</Label>
                    <Input
                      id="maxAge"
                      name="maxAge"
                      type="number"
                      value={form.maxAge}
                      onChange={handleChange}
                      className="h-12"
                      data-testid="input-scheme-max-age"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="genders">{t('eligible_genders')}</Label>
                  <Input
                    id="genders"
                    name="genders"
                    value={form.genders}
                    onChange={handleChange}
                    placeholder="female, male"
                    className="h-12"
                    data-testid="input-scheme-genders"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="castes">{t('eligible_castes')}</Label>
                  <Input
                    id="castes"
                    name="castes"
                    value={form.castes}
                    onChange={handleChange}
                    placeholder="obc, sc, st"
                    className="h-12"
                    data-testid="input-scheme-castes"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="occupations">{t('eligible_occupations')}</Label>
                  <Input
                    id="occupations"
                    name="occupations"
                    value={form.occupations}
                    onChange={handleChange}
                    placeholder="farmer, weaver"
                    className="h-12"
                    data-testid="input-scheme-occupations"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="flex items-center gap-3 p-4 border rounded-xl bg-background hover:bg-muted/50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      name="disabled"
                      checked={form.disabled}
                      onChange={handleChange}
                      className="w-5 h-5 rounded border-input text-primary focus:ring-primary"
                      data-testid="checkbox-scheme-disabled"
                    />
                    <span className="text-sm font-medium select-none">{t('disability_required')}</span>
                  </label>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              type="submit"
              className="w-full h-12 text-lg"
              disabled={createScheme.isPending}
              data-testid="button-create-scheme"
            >
              {createScheme.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Plus className="w-5 h-5 mr-2" />
                  {t('create_scheme')}
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-display font-bold">{t('existing_schemes')}</h2>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : !schemes || schemes.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t('no_schemes_yet')}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schemes.map((scheme) => (
              <Card key={scheme.id} className="hover-elevate" data-testid={`card-scheme-${scheme.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-9 h-9 bg-secondary/10 text-secondary rounded-lg flex items-center justify-center shrink-0">
                      <Landmark className="w-4 h-4" />
                    </div>
                    <a
                      href={scheme.applicationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted-foreground hover:text-primary transition-colors"
                      data-testid={`link-scheme-url-${scheme.id}`}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                  <CardTitle className="text-base leading-snug">{scheme.name}</CardTitle>
                  <Badge variant="secondary" className="w-fit">
                    {scheme.ministry}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3">{scheme.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
