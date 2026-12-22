import { useState } from 'react';
import { copy } from '@/copy/id';
import { NewPinPad, PinPad } from '@/features/PinPad';
import { checkPin, disableLock, isLockEnabled, setPin } from '@/services/lock';
import { ListRow, Screen, Sheet, SwitchRow } from '@/ui';

export default function Keamanan() {
  const [enabled, setEnabled] = useState(isLockEnabled);
  const [step, setStep] = useState<'new' | 'off' | 'change' | null>(null);

  return (
    <Screen back title={copy.settings.security}>
      <SwitchRow icon="Fingerprint" title={copy.lock.enable} subtitle={copy.onboarding.lockHint} value={enabled} onChange={(on) => setStep(on ? 'new' : 'off')} />
      {enabled ? <ListRow title={copy.lock.change} chevron onPress={() => setStep('change')} /> : null}
      <Sheet visible={!!step} onClose={() => setStep(null)} title={copy.lock.enable}>
        {step === 'new' ? <NewPinPad onDone={(pin) => setPin(pin).then(() => { setEnabled(true); setStep(null); })} /> : null}
        {step === 'off' || step === 'change' ? (
          <PinPad
            title={copy.lock.title}
            onComplete={async (pin) => {
              if (!(await checkPin(pin))) return copy.lock.wrong;
              if (step === 'change') setStep('new');
              else { await disableLock(); setEnabled(false); setStep(null); }
              return null;
            }}
          />
        ) : null}
      </Sheet>
    </Screen>
  );
}
