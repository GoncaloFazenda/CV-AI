'use client';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Field, SelectMenu } from '@cv-ai/ui';
import { modeLabels, uniqueTags } from '@cv-ai/core';
import { profile, newJob, workMode, type NewJob, type Profile } from '@cv-ai/contracts';
import { RequestNotice } from '../../shared/request-notice';
import styles from './forms.module.css';

function parseTags(raw: string) {
  return uniqueTags(raw.split(','));
}
const technologies = z
  .string()
  .refine(
    (value) => profile.shape.technologies.safeParse(parseTags(value)).success,
    'Usa até 30 termos, com um máximo de 40 caracteres cada.',
  );
const fields = profile.extend({ technologies });
const vacancy = newJob.extend({
  technologies,
  salary: z
    .string()
    .trim()
    .max(120, 'Usa até 120 caracteres.')
    .refine(
      (value) => !value || newJob.shape.salary.safeParse(value).success,
      'Indica o valor publicado ou deixa em branco.',
    ),
  url: z
    .string()
    .trim()
    .refine(
      (url) => !url || newJob.shape.url.safeParse(url).success,
      'Usa uma ligação HTTPS válida, sem credenciais.',
    ),
});

type Editor<T> = { onSave: (values: T) => void; error: Error | null; busy: boolean };

export function ProfileForm({
  initial,
  onSave,
  error,
  busy,
}: Editor<Profile> & { initial: Profile }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof fields>>({
    resolver: zodResolver(fields),
    defaultValues: { ...initial, technologies: initial.technologies.join(', ') },
  });
  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit((data) =>
          onSave({ ...data, technologies: parseTags(data.technologies) }),
        )}
        className={styles.form}
      >
        <Field label="Nome" error={errors.name?.message}>
          {(attrs) => (
            <input
              {...attrs}
              {...register('name')}
              autoComplete="given-name"
              maxLength={120}
              required
            />
          )}
        </Field>
        <Field label="Função" error={errors.role?.message}>
          {(attrs) => (
            <input
              {...attrs}
              {...register('role')}
              placeholder="Ex. Frontend Developer"
              maxLength={120}
            />
          )}
        </Field>
        <Field label="Localização" error={errors.location?.message}>
          {(attrs) => (
            <input
              {...attrs}
              {...register('location')}
              placeholder="Cidade ou região"
              maxLength={120}
            />
          )}
        </Field>
        <Field
          label="Tecnologias que dominas"
          hint="Separa com vírgulas. Usamos esta lista para comparar as tecnologias de cada vaga."
          error={errors.technologies?.message}
        >
          {(attrs) => (
            <textarea
              {...attrs}
              {...register('technologies')}
              rows={3}
              placeholder="React, TypeScript, CSS"
              maxLength={1500}
            />
          )}
        </Field>
        {error && <RequestNotice error={error} />}
        <Button tone="primary" type="submit" busy={busy}>
          Guardar perfil
        </Button>
      </form>

      <form className={styles.logout} action="/auth/logout" method="post">
        <Button tone="quiet" type="submit">
          Terminar sessão
        </Button>
      </form>
    </>
  );
}

export function JobForm({ onSave, error, busy }: Editor<NewJob>) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<z.infer<typeof vacancy>>({
    resolver: zodResolver(vacancy),
    defaultValues: {
      workMode: 'unknown',
      technologies: '',
      salary: '',
      url: '',
      title: '',
      company: '',
      location: '',
      description: '',
    },
  });
  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={handleSubmit((data) =>
        onSave({
          ...data,
          technologies: parseTags(data.technologies),
          salary: data.salary || null,
          url: data.url || null,
        }),
      )}
      autoComplete="on"
    >
      <Field label="Cargo" error={errors.title?.message}>
        {(attrs) => (
          <input
            {...attrs}
            {...register('title')}
            maxLength={120}
            required
            placeholder="Ex. Frontend Engineer"
          />
        )}
      </Field>
      <Field label="Empresa" error={errors.company?.message}>
        {(attrs) => <input {...attrs} {...register('company')} required maxLength={120} />}
      </Field>
      <Field label="Ligação ao anúncio" error={errors.url?.message}>
        {(attrs) => (
          <input
            {...attrs}
            {...register('url')}
            maxLength={1600}
            placeholder="https://"
            type="url"
          />
        )}
      </Field>
      <div className={styles.row}>
        <Field label="Localização" error={errors.location?.message}>
          {(attrs) => (
            <input
              {...attrs}
              {...register('location')}
              maxLength={120}
              placeholder="Cidade ou país"
            />
          )}
        </Field>
        <Controller
          control={control}
          name="workMode"
          render={({ field }) => (
            <div className={styles.select}>
              <span>Regime</span>
              <SelectMenu
                label="Regime da vaga"
                value={field.value}
                options={workMode.options.map((value) => ({ value, label: modeLabels[value] }))}
                onChange={field.onChange}
              />
            </div>
          )}
        />
      </div>
      <Field
        label="Salário publicado"
        hint="Copia o valor, a moeda e o período do anúncio. Se não há valor, deixa em branco."
        error={errors.salary?.message}
      >
        {(attrs) => (
          <input
            {...attrs}
            {...register('salary')}
            maxLength={120}
            placeholder="Ex. 42 000 € brutos/ano"
          />
        )}
      </Field>
      <Field label="Tecnologias" error={errors.technologies?.message}>
        {(attrs) => (
          <input
            {...attrs}
            {...register('technologies')}
            maxLength={1500}
            placeholder="React, TypeScript, CSS"
          />
        )}
      </Field>
      <Field label="Descrição" error={errors.description?.message}>
        {(attrs) => <textarea {...attrs} {...register('description')} maxLength={8000} rows={4} />}
      </Field>
      {error && <RequestNotice error={error} />}
      <Button tone="primary" type="submit" busy={busy}>
        Adicionar à lista
      </Button>
    </form>
  );
}
