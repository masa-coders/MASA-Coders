'use client';

import { useState, FormEvent, ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { validateEmail, validateName, validateMessage } from '@/lib/utils';

interface FormData {
  name: string;
  email: string;
  projectType: string;
  budgetRange: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export default function ContactForm() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    projectType: 'Web Development',
    budgetRange: '15,000 - 50,000',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!validateName(formData.name)) {
      newErrors.name = 'Name must be between 2 and 50 characters';
    }

    if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!validateMessage(formData.message)) {
      newErrors.message = 'Message must be between 10 and 1000 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitStatus('success');
        setFormData({
          name: '',
          email: '',
          projectType: 'Web Development',
          budgetRange: '15,000 - 50,000',
          message: '',
        });
        setTimeout(() => setSubmitStatus('idle'), 3000);
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="section-shell mx-auto max-w-2xl space-y-5 p-5 sm:p-8"
    >
      <div className="rounded-lg border border-slate-700/60 bg-slate-900/35 px-4 py-3">
        <p className="text-sm font-semibold text-cyan-200">Tell us your goal. We reply within one business day.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {/* Name */}
      <div>
        <label htmlFor="contact-name" className="block text-sm font-medium text-slate-100 mb-2">
          Full Name
        </label>
        <input
          id="contact-name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'contact-name-error' : undefined}
          className={`w-full rounded-lg border px-4 py-3 text-base focus:outline-none ${
            errors.name
              ? 'border-danger'
              : 'border-slate-600/50 focus:border-cyan-400'
          } text-white`}
          placeholder="Your full name"
          disabled={isSubmitting}
        />
        {errors.name && <p id="contact-name-error" className="text-danger text-sm mt-1">{errors.name}</p>}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="contact-email" className="block text-sm font-medium text-slate-100 mb-2">
          Email Address
        </label>
        <input
          id="contact-email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'contact-email-error' : undefined}
          className={`w-full rounded-lg border px-4 py-3 text-base focus:outline-none ${
            errors.email
              ? 'border-danger'
              : 'border-slate-600/50 focus:border-cyan-400'
          } text-white`}
          placeholder="your@email.com"
          disabled={isSubmitting}
        />
        {errors.email && <p id="contact-email-error" className="text-danger text-sm mt-1">{errors.email}</p>}
      </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-100">
            Project Type
          </label>
          <select
            name="projectType"
            value={formData.projectType}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-600/50 px-4 py-3 text-base text-white focus:border-cyan-400 focus:outline-none"
            disabled={isSubmitting}
          >
            <option value="Web Development">Web Development</option>
            <option value="AI Solution">AI Solution</option>
            <option value="SaaS Platform">SaaS Platform</option>
            <option value="Mobile App">Mobile App</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-100">
            Budget Range (NPR)
          </label>
          <select
            name="budgetRange"
            value={formData.budgetRange}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-600/50 px-4 py-3 text-base text-white focus:border-cyan-400 focus:outline-none"
            disabled={isSubmitting}
          >
            <option value="15,000 - 50,000">15,000 - 50,000</option>
            <option value="50,000 - 150,000">50,000 - 150,000</option>
            <option value="150,000+">150,000+</option>
            <option value="Not sure yet">Not sure yet</option>
          </select>
        </div>
      </div>

      {/* Message */}
      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-slate-100 mb-2">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          rows={5}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-help'}
          className={`w-full resize-none rounded-lg border px-4 py-3 text-base focus:outline-none ${
            errors.message
              ? 'border-danger'
              : 'border-slate-600/50 focus:border-cyan-400'
          } text-white`}
          placeholder="Tell us about your project..."
          disabled={isSubmitting}
        ></textarea>
        {errors.message && <p id="contact-message-error" className="text-danger text-sm mt-1">{errors.message}</p>}
        <p id="contact-message-help" className="mt-1 text-xs text-slate-400">Minimum 10 characters. Include goals, timeline, and must-have features.</p>
      </div>

      {/* Status Messages */}
      {submitStatus === 'success' && (
        <div className="p-4 bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 rounded-lg text-sm">
          ✓ Thank you! We'll get back to you soon.
        </div>
      )}

      {submitStatus === 'error' && (
        <div className="p-4 bg-danger/20 border border-danger/60 text-red-300 rounded-lg text-sm">
          Something went wrong. Please try again.
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full btn-primary font-semibold py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Sending...' : 'Send Message'}
      </button>
    </motion.form>
  );
}
