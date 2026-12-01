import { z } from "zod";
import { zColor } from "@remotion/zod-types";

/** One side of the pair. With no `icon`, the badge is drawn in code from the symbol and colours. */
export const tokenSchema = z.object({
  symbol: z.string().min(1).max(10),
  color: zColor(),
  color2: zColor(),
  icon: z.string().optional().describe("Path in /public or an https URL. Leave empty to draw the badge in code."),
});

export const pairLaunchSchema = z.object({
  base: tokenSchema,
  quote: tokenSchema,
  separator: z.string().max(3),
  subtitle: z.string().max(60),
  brand: z.object({
    name: z.string().max(24),
    logo: z.string().optional().describe("Path in /public or an https URL. Leave empty for a text wordmark."),
  }),
  accent: zColor(),
  durationInSeconds: z.number().min(4).max(20),
});

export type Token = z.infer<typeof tokenSchema>;
export type PairLaunchProps = z.infer<typeof pairLaunchSchema>;

export const defaultPairLaunchProps: PairLaunchProps = {
  base: { symbol: "SOL", color: "#9945FF", color2: "#14F195" },
  quote: { symbol: "USDC", color: "#2775CA", color2: "#5AA9F2" },
  separator: "-",
  subtitle: "is now live on Orbit",
  brand: { name: "ORBIT" },
  accent: "#3DD9C2",
  durationInSeconds: 8,
};
