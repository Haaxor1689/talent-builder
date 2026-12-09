import dedent from 'dedent';
import { BookOpenText } from 'lucide-react';

import CollapsibleSection from '#components/styled/CollapsibleSection.tsx';
import Md from '#components/styled/Md.tsx';

const collectionInstructionsText = dedent`
# Collection Basics

Collections group talent trees together. Edit the collection name and icon at the top of the page, and use the notes area to add context or instructions. Notes support Markdown formatting.

Set a maximum talent point limit for the collection's calculators, or leave it empty to use each calculator's row-based default.

# Adding Trees

Open the talent tree you want to add, select **Collections** in the top bar, then choose **Add** next to this collection. You can add trees to collections you have permission to edit.

Tree visibility is not enforced inside collections. You can add a private tree to a public collection, and anyone who can open the collection can view and use that tree. The tree stays hidden from the general talent tree search, so it can only be found through the collection.

# Organizing Trees

Open a class tab to view its notes and trees. Drag trees between its slots and the unassigned trees area. To move a tree to another class, first drag it to the unassigned trees area, then open the destination class and drag it into a slot.

Use **Add class** to add another class, or use the controls in an open tab to reorder or remove it. Removing a class returns its trees to the unassigned area. Save the collection to keep your changes.

# Saving and Sharing

Use **Save collection** to set the collection's name, URL, and visibility. Public collections are listed in the collection search, while private collections are hidden from listings but can still be opened by anyone with the URL. Use the delete button to remove a collection you no longer need.
`;

const CollectionInstructions = () => (
	<CollapsibleSection
		title={
			<>
				<BookOpenText /> Instructions
			</>
		}
		storageKey="collection"
	>
		<Md text={collectionInstructionsText} />
	</CollapsibleSection>
);

export default CollectionInstructions;
