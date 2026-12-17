declare namespace App {
  interface Locals {
    /** Set by a page that renders a content entry outside its own route (the styleguide renders
     *  the kitchen sink), so image paths still resolve relative to that entry's MDX file. */
    contentFile?: string;
  }
}
