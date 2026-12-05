
import React from "react";
import { MARK_POINTS, SET_IDS, type Mark } from "#scenes/catalog";
import { stageMark, type SetRecipe } from "#scenes/library";
import { BlockSet } from "./blocks";
import type { Pos } from "#scenes/schema";
import { CoffeeFarm } from "./coffee-farm";
import { CoffeeShop, ContainerPort, HostStudio, StockExchange, WorldMap } from "./vivid";
import { Bank, FedRoom, GasStation, GoldShop, GoldVault, Strait, TradingFloor } from "./artwork";

export type SetId = (typeof SET_IDS)[number];
export type SetArtwork = React.ComponentType;
type SetDefinition = { Artwork: SetArtwork; marks: Readonly<Record<Mark, { x: number; y: number }>> };

export const SET_REGISTRY: Record<SetId, SetDefinition> = {
  "tiem-vang": { Artwork: GoldShop, marks: MARK_POINTS },
  "san-giao-dich": { Artwork: TradingFloor, marks: MARK_POINTS },
  "kho-vang": { Artwork: GoldVault, marks: MARK_POINTS },
  "phong-fed": { Artwork: FedRoom, marks: MARK_POINTS },
  "eo-bien": { Artwork: Strait, marks: MARK_POINTS },
  "cay-xang": { Artwork: GasStation, marks: MARK_POINTS },
  "ngan-hang": { Artwork: Bank, marks: MARK_POINTS },
  "vuon-ca-phe": { Artwork: CoffeeFarm, marks: MARK_POINTS },
  "cang-container": { Artwork: ContainerPort, marks: MARK_POINTS },
  "tiem-ca-phe": { Artwork: CoffeeShop, marks: MARK_POINTS },
  "san-chung-khoan": { Artwork: StockExchange, marks: MARK_POINTS },
  "ban-do-the-gioi": { Artwork: WorldMap, marks: MARK_POINTS },
  "studio-dan-chuyen": { Artwork: HostStudio, marks: MARK_POINTS },
};

function getSet(id: string): SetDefinition {
  if (!Object.prototype.hasOwnProperty.call(SET_REGISTRY, id)) {
    throw new Error(`Bối cảnh "${id}" chưa có trong registry.`);
  }
  return SET_REGISTRY[id as SetId];
}

export function resolveStagePoint(id: string, pos: Pos, recipe?: SetRecipe) {
  if (recipe) return typeof pos === "string" ? stageMark(pos, recipe) : pos;
  const { marks } = getSet(id);
  return typeof pos === "string" ? marks[pos] : pos;
}

export function SetBackground({ id, Artwork, recipe, width = 1280, height = 720 }: {
  recipe?: SetRecipe;
  id: string;
  Artwork?: SetArtwork;
  width?: number;
  height?: number;
}) {
  const Drawing = recipe ? undefined : Artwork ?? getSet(id).Artwork;
  return <g data-set={id} transform={`scale(${width / 1280} ${height / 720})`} stroke="#1a1a1a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
    {recipe ? <BlockSet recipe={recipe} /> : Drawing && <Drawing />}
  </g>;
}
