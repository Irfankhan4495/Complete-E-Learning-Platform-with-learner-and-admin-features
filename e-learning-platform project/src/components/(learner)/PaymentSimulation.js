'use client';

import { useState } from 'react';
import InputField from '../shared/InputField';
import Button from '../shared/Button';
import Modal from '../shared/Modal';

export default function PaymentSimulation({ course, onConfirm, onCancel }) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsProcessing(false);
    onConfirm();
  };

  return (
    <Modal isOpen={true} onClose={onCancel} title="Complete Payment">
      <div className="p-4">
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold">Order Summary</h3>
          <p className="text-gray-600">{course.courseName}</p>
          <p className="text-xl font-bold mt-2">${course.fees}</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <InputField
            label="Card Number"
            name="cardNumber"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            placeholder="1234 5678 9012 3456"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Expiry Date"
              name="expiryDate"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              placeholder="MM/YY"
              required
            />
            <InputField
              label="CVV"
              name="cvv"
              type="password"
              value={cvv}
              onChange={(e) => setCvv(e.target.value)}
              placeholder="123"
              required
            />
          </div>
          
          <div className="flex gap-2 mt-6">
            <Button type="submit" variant="primary" disabled={isProcessing}>
              {isProcessing ? 'Processing...' : `Pay $${course.fees}`}
            </Button>
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
        
        <p className="text-sm text-gray-500 mt-4 text-center">
          This is a simulated payment. No real charge will be made.
        </p>
      </div>
    </Modal>
  );
}