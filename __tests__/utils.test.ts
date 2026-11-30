/** Example unit test for the pure reorder helpers used by drag-and-drop. */
import { moveItem, withSequentialPositions } from '@/utils/reorder';

describe('moveItem', () => {
  it('moves an item down without mutating the input', () => {
    const input = ['a', 'b', 'c'];
    expect(moveItem(input, 0, 2)).toEqual(['b', 'c', 'a']);
    expect(input).toEqual(['a', 'b', 'c']);
  });

  it('moves an item up', () => {
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
  });
});

describe('withSequentialPositions', () => {
  it('renumbers positions from zero', () => {
    const result = withSequentialPositions([{ position: 9 }, { position: 4 }]);
    expect(result.map((item) => item.position)).toEqual([0, 1]);
  });
});
