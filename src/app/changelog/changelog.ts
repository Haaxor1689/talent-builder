import dedent from 'dedent';

const changelog = [
	dedent`
		# December 09, 2026

		- **More flexible calculators and collections** Calculators and collections now support any number of talent trees, with controls to add, reorder, replace, or remove tree slots. Saved builds use the new tree format while older links and builds remain supported.
		- **Configurable talent classes** Talent groups now support custom names, icons, colors, visibility, and point limits. The new /classes page provides searchable and infinite class browsing, class creation and editing, and links to filtered talent trees.
		- **Expanded collection organization** Collections can now organize classes into persistent groups, use class tabs in calculators, and assign custom class information through an improved class picker and editor.
		- **Tree spellbooks** Talents marked with spells now expose a spellbook view in calculators and tree tools, making informational spells easier to browse.
		- **Smoother navigation and browsing** Dialogs and tooltips now reset correctly between pages, filter searches are synchronized more reliably with URLs, and talent browsing has received layout and filtering improvements.
		- **Platform and data upgrades** The app has upgraded to Next.js 16.5 and newer Better Auth and Drizzle dependencies, with a new migration workflow for database and saved-build updates.
`,
	dedent`
		# October 18, 2026

		- **Automatic Ko-fi supporter access** Ko-fi donations now automatically grant supporter access to linked Discord accounts, including donations made before the account is linked.
		- **More reliable page updates** Cache invalidation has been improved so profiles and shared talent content reflect changes more reliably.
`,
	dedent`
		# October 02, 2026

		- **Classic talent collections** Public talent collections are now available for Forever, TBC 2.4.3, and Wrath 3.3.5, including Death Knight trees where supported.
		- **Collection notes** Collections now support shared Markdown notes and editable class-specific notes alongside their talent calculators.
`,
	dedent`
		# September 12, 2026

		- **Fixed collections bug** Collections that contain deleted trees will no longer break and will handle missing trees gracefully.
`,
	dedent`
		# July 09, 2026

		- **Cleaner tree links** Talent tree pages now use clearer links, and older links continue to work through automatic redirects.
		- **Better in-page guidance** The builder and calculator now include instructions sections describing how to use each feature.
		- **Safer custom URLs** Some protected words are now blocked when saving custom links to avoid confusing or broken pages.
		- **Page polish and discovery** Several pages were cleaned up and public content is now easier to discover.
		- **Better sharing and search behavior** Shared links now have more consistent previews, private or invalid pages are less likely to appear in search, and missing pages show clearer information.
`,
	dedent`
		# March 30, 2026

		- **Collections 2.0** The collections feature has been rewritten and made available to supporters. You can now create custom private and public collections and assign trees for convenient calculator access and sharing.
		- **Builder mobile improvements** Adjusted various elements and interactions in the talent builder for a better mobile experience on smaller screens.
		- **Icon picker improvements** The icons in the grid at the bottom are now sorted by name for easier browsing and the height of the container has been increased to show more icons at once.
		- **Custom URL slugs** Supporters can now customize URLs for talent trees, collections and builds.
`,
	dedent`
		# March 12, 2026

		- **Support for different tree layouts** Talent editor now handles multiple tree sizes. Filters have been added to the tree list and calculator to reflect this, and the talent tree listings now show which layout they use, and the calculator will automatically select the correct one when loading builds.
		- **Collection page redirects** Old collection links will now redirect to the new collection pages.
		- **Performance improvements** Talent and build tooltips were optimized to feel smoother, especially in heavy calculator views.
		- **General builder and calculator polish** Several parts of the builder, calculator, previews, dialogs, and top bar were cleaned up for a more consistent experience.
`
];

export default changelog;
