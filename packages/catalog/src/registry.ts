import { isPublished, type Keyboard } from "./index";

/** One board entry in `software/registry/index.json`. */
export interface RegistryBoard {
  board_id: string;
  hw_rev: number;
  /** Path relative to `software/`. */
  definition: string;
  /** GitHub tree URL for the published files. */
  files_url: string;
  /** Storefront product page; null when the board is not sold. */
  shop_url: string | null;
}

export interface Registry {
  schema: string;
  generated: string;
  mcus: readonly unknown[];
  boards: RegistryBoard[];
  firmware: readonly unknown[];
}

export interface RegistryInputs {
  /** Date written when the registry is generated; `--check` keeps the existing one. */
  generated: string;
  /** Site root, without a trailing slash. */
  siteUrl: string;
}

/**
 * The Studio projection of the catalogue. Only published designs are listed;
 * the definition path and the display links come from the entry, and `mcus`
 * and `firmware` stay untouched.
 */
export function buildRegistry(
  keyboards: readonly Keyboard[],
  existing: Registry,
  { generated, siteUrl }: RegistryInputs,
): Registry {
  const site = siteUrl.replace(/\/$/, "");

  const boards = keyboards.filter(isPublished).map((board) => {
    const prefix = "software/";
    if (!board.design.definition.startsWith(prefix)) {
      throw new Error(
        `The catalogue entry "${board.id}" must point at ${prefix}boards/<id>/rev<rev>.json.`,
      );
    }

    const definition = board.design.definition.slice(prefix.length);
    const expected = `boards/${board.id}/rev${board.hwRev}.json`;
    if (definition !== expected) {
      throw new Error(
        `The catalogue entry "${board.id}" points at "${definition}", expected "${expected}".`,
      );
    }

    return {
      board_id: board.id,
      hw_rev: board.hwRev,
      definition,
      files_url: board.design.files,
      shop_url: board.shop ? `${site}/shop/?p=${board.shop.handle}` : null,
    };
  });

  return {
    schema: existing.schema,
    generated,
    mcus: existing.mcus,
    boards,
    firmware: existing.firmware,
  };
}
