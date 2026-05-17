import React from 'react';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';

interface Props {
  open: boolean;
  onContinue: () => void;
}

const RegisterSuccessModal = ({ open, onContinue }: Props) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50 dark:bg-black/70 px-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardContent className="pt-6 pb-6 text-center space-y-4">
          <div className="flex justify-center">
            <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-3">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Welcome to Shiftify!</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Your account has been created successfully. You can now sign in to get started.
            </p>
          </div>

          <Button onClick={onContinue} className="w-full h-11">
            Continue to Sign In
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegisterSuccessModal;
