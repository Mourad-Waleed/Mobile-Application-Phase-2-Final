import { useState } from 'react';
import { normalizeEgyptianPhone, validateDeliveryAddress } from '../utils/validation';

const EMPTY_ADDRESS = { recipient: '', phone: '', street: '', building: '', apartment: '', instructions: '' };

export default function useDeliveryAddressViewModel({ initialAddress, onConfirm } = {}) {
  const [form, setForm] = useState({ ...EMPTY_ADDRESS, ...(initialAddress || {}) });
  const [errors, setErrors] = useState({});
  const [saveAddress, setSaveAddress] = useState(true);
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setFormError(null);
  };

  const submit = async () => {
    const nextErrors = validateDeliveryAddress(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return false;
    setIsSubmitting(true);
    setFormError(null);
    const address = { ...form, phone: normalizeEgyptianPhone(form.phone) };
    try {
      await onConfirm?.(address, saveAddress);
      return true;
    } catch (error) {
      setFormError(error?.message || 'Your order could not be placed. Please try again.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    state: { form, errors, saveAddress, formError, isSubmitting },
    actions: { update, setSaveAddress, submit },
  };
}
