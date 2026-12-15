import { memo, useId } from 'react';
import {
  CharacterSceneGraph,
  VARIANT_VIEWBOX,
  type CharacterAnimationState,
  type CharacterAppearance,
  type CharacterCameraFocus,
  type CharacterPose,
  type CharacterVariant,
} from '../character/CharacterRenderer';

export type {
  CharacterAppearance,
  CharacterAnimationState,
  CharacterCameraFocus,
  CharacterPose,
  CharacterVariant,
};

/**
 * Embedded SVG group compatible with 0..100 x 0..120 coordinate maps
 * (CinematicBackground, WorldJourneyMap, InteractiveUniverseMap, WorldLandscape).
 */
export const PersonGraphic = memo(function PersonGraphic({
  profile,
  animated = true,
  pose = 'front',
  animationState = 'idle',
}: {
  profile: CharacterAppearance;
  animated?: boolean;
  pose?: CharacterPose;
  animationState?: CharacterAnimationState;
}) {
  const uid = useId().replace(/:/g, '');
  // Maps 220x340 character space nicely into ~0..100 x 0..120 centered at (50, 62)
  return (
    <g transform="translate(8, -2) scale(0.375)">
      <CharacterSceneGraph
        profile={profile}
        animated={animated}
        pose={pose}
        animationState={animationState}
        idPrefix={`pg-${uid}`}
      />
    </g>
  );
});

const CAMERA_TRANSFORMS: Record<CharacterCameraFocus, { scale: number; yOffset: string }> = {
  full: { scale: 1, yOffset: '0%' },
  head: { scale: 1.85, yOffset: '30%' },
  face: { scale: 2.15, yOffset: '34%' },
  torso: { scale: 1.5, yOffset: '6%' },
  feet: { scale: 1.85, yOffset: '-36%' },
  accessory: { scale: 1.4, yOffset: '10%' },
};

export const CharacterPortrait = memo(function CharacterPortrait({
  profile,
  className = '',
  label = 'Character',
  animated = true,
  variant = 'full',
  pose = 'front',
  animationState = 'idle',
  cameraFocus = 'full',
  zoom = 1,
}: {
  profile: CharacterAppearance;
  className?: string;
  label?: string;
  animated?: boolean;
  variant?: CharacterVariant;
  pose?: CharacterPose;
  animationState?: CharacterAnimationState;
  cameraFocus?: CharacterCameraFocus;
  zoom?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const viewBox = VARIANT_VIEWBOX[variant];
  const focus = CAMERA_TRANSFORMS[cameraFocus];
  const combinedScale =
    variant === 'full' ? Number((focus.scale * zoom).toFixed(3)) : zoom;

  const style =
    variant === 'full' && (cameraFocus !== 'full' || zoom !== 1)
      ? {
          transform: `translate3d(0, ${focus.yOffset}, 0) scale(${combinedScale})`,
          transformOrigin: '50% 48%',
        }
      : undefined;

  return (
    <svg
      className={`transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${className}`}
      viewBox={viewBox}
      aria-label={label}
      style={style}
    >
      <CharacterSceneGraph
        profile={profile}
        animated={animated}
        pose={pose}
        animationState={animationState}
        idPrefix={`cp-${uid}`}
      />
    </svg>
  );
});
