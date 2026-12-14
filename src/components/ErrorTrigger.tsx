import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Test error triggered by user');
  }

  return (
    <button type="button" className="error-trigger" onClick={() => setShouldCrash(true)}>
      Break the app
    </button>
  );
}
