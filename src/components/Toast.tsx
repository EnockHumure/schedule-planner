import { useState, useRef, useEffect } from 'react';

type Props = { message: string | null };

export default function Toast({ message }: Props) {
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!message) return;
    setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 3000);
  }, [message]);

  return <div className={`toast${visible ? ' show' : ''}`}>{message}</div>;
}
