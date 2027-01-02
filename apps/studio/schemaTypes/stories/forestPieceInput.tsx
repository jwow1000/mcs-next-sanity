import {useFormValue, type StringInputProps} from 'sanity'

type Piece = {_key: string; name?: string; slug?: {current?: string}}

/** A dropdown with the other pieces of the same forest. Stores the slug of the picked one. */
export function ForestPieceInput(props: StringInputProps) {
  // The path starts with: content, {_key}, pieces, {_key}
  const pieces = useFormValue(props.path.slice(0, 3)) as Piece[] | undefined
  const own = props.path[3]
  const ownKey = typeof own === 'object' && '_key' in own ? own._key : undefined

  const list = (pieces ?? []).flatMap(({_key, name, slug}) =>
    slug?.current && _key !== ownKey ? [{title: name ?? slug.current, value: slug.current}] : [],
  )

  return props.renderDefault({
    ...props,
    // Without its custom input, a string with a list gets Sanity's own dropdown.
    schemaType: {...props.schemaType, components: undefined, options: {list}},
  })
}
