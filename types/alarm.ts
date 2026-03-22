export type Alarm = {
  id: string;
  hour: number;
  minute: number;
  enabled: boolean;
  label: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  icon: string;
  timerSeconds?: number;
  requiresPhoto?: boolean;
};

export const MORNING_TASKS: Task[] = [
  {
    id: 'fold-blanket',
    title: 'Fold your blanket',
    description: 'Fold your blanket neatly and take a photo to confirm.',
    icon: '🛏️',
    requiresPhoto: true,
  },
  {
    id: 'freshen-up',
    title: 'Freshen up',
    description: 'Wash your face and brush your teeth. You got this!',
    icon: '🪥',
  },
  {
    id: 'take-bath',
    title: 'Take a bath',
    description: 'A fresh bath to start the day right. You have 30 minutes.',
    icon: '🚿',
    timerSeconds: 30 * 60,
  },
];
