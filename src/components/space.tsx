
interface SpaceProps {
  space?: number;
};

export const SpacerY = ({ space = 2 }: SpaceProps) => {
  return <div className={`my-${space}`} />
}

