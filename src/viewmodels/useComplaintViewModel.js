import { useState } from 'react';
import { submitComplaint } from '../repositories/complaintRepository';

export default function useComplaintViewModel({ user } = {}) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const update = (field, setter) => (value) => {
    setter(value);
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setFormError(null);
    setSuccessMessage(null);
  };

  const send = async () => {
    const next = {};
    if (subject.trim().length < 3) next.subject = 'Enter a subject of at least 3 characters.';
    if (message.trim().length < 10) next.message = 'Please describe the issue in at least 10 characters.';
    if (message.trim().length > 2000) next.message = 'The message must be 2,000 characters or fewer.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setIsSubmitting(true);
    setFormError(null);
    try {
      const result = await submitComplaint({ userId: user?.userId, subject, message, imageUri });
      setSuccessMessage(result.status === 'Received'
        ? 'Your complaint has been sent.'
        : 'Your complaint is saved on this device and will be sent when you are online.');
      setSubject('');
      setMessage('');
      setImageUri(null);
    } catch (error) {
      setFormError(error?.message || 'Your complaint could not be saved. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    state: { subject, message, imageUri, errors, formError, isSubmitting, successMessage },
    actions: {
      setSubject: update('subject', setSubject),
      setMessage: update('message', setMessage),
      setImageUri,
      removeImage: () => setImageUri(null),
      send,
    },
  };
}
