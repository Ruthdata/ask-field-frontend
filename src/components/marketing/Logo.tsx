import { JoinStudyMark } from "@components/brand/JoinStudyLogo";

/**
 * The joinStudy mark. 24px by default; marketing CSS may size it differently.
 * Draws the simple mark (legible at small sizes). Pass `full` for the ringed version at 32px and up.
 */
export const LogoMark = ({ className = "h-6 w-6 flex-none", full = false }: { className?: string; full?: boolean }) => (
  <JoinStudyMark className={className} full={full} />
);
