import React from 'react';
import { expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { numberForEdit, WhatsAppNumber } from '../admin/WhatsAppNumber';

it('opens saved WhatsApp profiles as editable numbers without changing other links into phone numbers', () => {
  expect(numberForEdit('https://wa.me/255712345678?text=Hi')).toBe('255712345678');
  expect(numberForEdit('https://api.whatsapp.com/send?phone=255712345678')).toBe('255712345678');
  expect(numberForEdit('https://example.org/255712345678')).toBe('');
  expect(numberForEdit('+255 712 345 678')).toBe('+255 712 345 678');
});

it('requires a number in the shared field', () => {
  const {getByRole} = render(<WhatsAppNumber id="phone" onChange={() => {}} />);
  const field = getByRole('textbox') as HTMLInputElement;
  for (const value of ['', 'https://wa.me/255712345678', 'abc12345', '123']) {
    field.value = value;
    expect(field.checkValidity()).toBe(false);
  }
  for (const value of ['+255 712 345 678', '0712 345 678']) {
    field.value = value;
    expect(field.checkValidity()).toBe(true);
  }
});
