import { useEffect, useState } from 'react';
import { SERVER_EVENTS } from '@/lib/api';

export function useServerWake(): boolean {
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    const onWaking = () => setWaking(true);
    const onAwake = () => setWaking(false);
    window.addEventListener(SERVER_EVENTS.waking, onWaking);
    window.addEventListener(SERVER_EVENTS.awake, onAwake);
    return () => {
      window.removeEventListener(SERVER_EVENTS.waking, onWaking);
      window.removeEventListener(SERVER_EVENTS.awake, onAwake);
    };
  }, []);

  return waking;
}
