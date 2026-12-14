import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Deliberate error from ErrorTrigger');
  }

  return (
    <button className="button button--ghost" type="button" onClick={() => setShouldThrow(true)}>
      Trigger error (demo)
    </button>
  );
}
