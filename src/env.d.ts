/// <reference types="@sanity/astro/module" />
/// <reference path="../.astro/types.d.ts" />
import "react";

declare module "react" {
  interface Attributes {
    "client:load"?: boolean;
    "client:idle"?: boolean;
    "client:visible"?: boolean;
    "client:only"?: boolean | string;
  }
}
