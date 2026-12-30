import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { publicApi } from '../api/client';
import { RippleButton } from './RippleButton';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Please enter a valid email'),
  phone: z.string().trim().min(6, 'Please enter your phone number'),
  subject: z.string().trim().min(2, 'Please enter a subject'),
  message: z.string().trim().min(5, 'Please enter your message'),
  website: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export const ContactFormBox: React.FC<{ sourcePage?: string; initialSubject?: string }> = ({ sourcePage = 'contact', initialSubject = '' }) => {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset, resetField,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { subject: initialSubject } });

  React.useEffect(() => {
    resetField('subject', { defaultValue: initialSubject });
  }, [initialSubject, resetField]);

  const onSubmit = async (values: FormValues) => {
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await publicApi.submitInquiry({ ...values, website: values.website || '', sourcePage });
      setSuccessMsg(res.message);
      reset();
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to send message');
    }
  };

  const prefix = React.useId();
  const field = (key: 'name' | 'email' | 'phone' | 'subject' | 'message', label: string,
                 icon: string, hint: string, maxLength: number) => {
    const id = `${prefix}-${key}`;
    const error = errors[key];
    const common = {
      id, maxLength, required: true, placeholder: hint, 'aria-label': label,
      className: 'form-control form-control-lg',
      'aria-invalid': Boolean(error),
      'aria-describedby': error ? id + '-error' : undefined,
      ...register(key),
    };
    return (
      <div className={`inquiry-field inquiry-${key}`}>
        <i className={`bi bi-${icon}`} aria-hidden="true" />
        <label htmlFor={id}>{label}</label>
        {key === 'message' ? <textarea rows={5} {...common} /> : (
          <input {...common} type={key === 'phone' ? 'tel' : key === 'email' ? 'email' : 'text'}
            autoComplete={key === 'phone' ? 'tel' : key === 'subject' ? 'off' : key} />
        )}
        {error && <small id={id + '-error'} role="alert" className="text-danger">{error.message}</small>}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="inquiry-form">
      <input type="text" {...register('website')} tabIndex={-1} autoComplete="off" style={{ display: 'none' }} aria-hidden="true" />
      <fieldset>
        <legend>Your details</legend>
        {field('name', 'Full name', 'person', 'Your name', 160)}
        {field('email', 'Email', 'envelope', 'Your email', 160)}
        {field('phone', 'Phone', 'telephone', 'Your phone number', 80)}
      </fieldset>
      <fieldset>
        <legend>About your project</legend>
        {field('subject', 'Subject', 'chat-left-text', 'What do you need?', 255)}
        {field('message', 'Message', 'pencil', 'Tell us about your idea', 4000)}
      </fieldset>
      {successMsg && (
        <div className="col-12">
          <div role="status" className="alert alert-success mb-0">{successMsg}</div>
        </div>
      )}
      {errorMsg && (
        <div className="col-12">
          <div role="alert" className="alert alert-danger mb-0">{errorMsg}</div>
        </div>
      )}
      <div className="col-12">
        <RippleButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending...' : 'Send Message'} <i className="bi bi-send ms-2" aria-hidden="true" />
        </RippleButton>
      </div>
    </form>
  );
};
