import type { Prop } from "#scenes/schema";
import { samplePuppet, type PuppetMotion } from "./motion";
import { arms, BODY_CAST, BODY_CUONG, BODY_QUAN, legs } from "./skeleton";
import type { Joint } from "./ik";

export function puppetRig(props: PuppetMotion, motion: ReturnType<typeof samplePuppet>, held: Prop[]) {
  const { role } = props.actor;
  const body = role === "quan" ? BODY_QUAN : role === "cuong" ? BODY_CUONG : BODY_CAST;
  const targets: Partial<Record<"l" | "r", Joint>> = {};
  for (const { hold } of held) {
    if (hold?.target) targets[hold.hand] = [hold.target.x * 400, hold.target.y * 600];
  }
  return { body, feet: legs(body, motion.gait), hands: arms(body, motion.arms, targets) };
}

export function gripOnStage(props: PuppetMotion, held: Prop[], hand: "l" | "r") {
  const { width = 1280, height = 720 } = props;
  const motion = samplePuppet(props);
  const { hands, feet } = puppetRig(props, motion, held);
  const [x, y] = hands[hand][2];
  const scale = props.actor.scale * height / 1460;
  const dx = (x - 200) * motion.turn * scale;
  const dy = (y - feet.ground) * scale;
  const angle = motion.rotation * Math.PI / 180;
  return {
    x: motion.x + (motion.shake + dx * Math.cos(angle) - dy * Math.sin(angle)) / width,
    y: motion.y + (-motion.lift * scale + dx * Math.sin(angle) + dy * Math.cos(angle)) / height,
  };
}
