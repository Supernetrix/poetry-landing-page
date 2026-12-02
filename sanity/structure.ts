import type {StructureResolver} from 'sanity/structure'

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items(S.documentTypeListItems().map((item) =>
      item.getId() === 'ecoProject'
        ? S.documentTypeListItem('ecoProject').title('Eco Homes')
            .child(S.documentTypeList('ecoProject').title('Eco Homes').defaultOrdering([
              { field: 'order', direction: 'asc' },
              { field: 'name', direction: 'asc' },
            ]))
        : item
    ))
