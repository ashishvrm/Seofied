'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Accent, Button, FormError, Text } from '@/components/ui';
import { queryKeys } from '@/data/queryKeys';
import { routes } from '@/domain/navigation/routes';
import { AuthFlowError } from '../AuthService';
import { useAuthService } from '../useAuthService';
import { AuthCard } from './AuthCard';
import { VERIFICATION_CODE_LENGTH, VerificationCodeInput } from './VerificationCodeInput';

/** Second sign-in step for people with an authenticator app enrolled. */
export function TwoFactorForm() {
  const auth = useAuthService();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const verify = async (completeCode: string) => {
    setIsVerifying(true);
    setError('');
    try {
      await auth.verifySecondFactor(completeCode);
      await queryClient.invalidateQueries({ queryKey: queryKeys.session() });
      router.replace(routes.portfolio());
    } catch (thrown) {
      setCode('');
      setError(thrown instanceof AuthFlowError ? thrown.message : 'We couldn’t check that code. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleChange = (next: string) => {
    setCode(next);
    if (next.length === VERIFICATION_CODE_LENGTH) void verify(next);
  };

  const cancel = async () => {
    await auth.signOut();
    router.replace(routes.signIn());
  };

  return (
    <AuthCard
      eyebrow="Two-step verification"
      headerAction={
        <Button variant="ghost" onClick={() => void cancel()}>
          Cancel
        </Button>
      }
      title={
        <>
          Enter your <Accent>code</Accent>
        </>
      }
      footer="Lost your device? Ask a workspace admin to reset two-step verification for your account."
    >
      <Text variant="lead">Open your authenticator app. We’ll sign you in as soon as the sixth digit is in.</Text>
      <VerificationCodeInput code={code} onChange={handleChange} disabled={isVerifying} />
      <FormError>{error}</FormError>
    </AuthCard>
  );
}
