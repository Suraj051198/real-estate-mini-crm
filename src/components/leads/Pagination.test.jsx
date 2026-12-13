import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Pagination from './Pagination'

const pageButtons = () =>
  screen.getAllByRole('button', { name: /^Page \d+$/ }).map((button) => button.textContent)

describe('Pagination', () => {
  it('shows every page number when there are 7 pages or fewer', () => {
    render(<Pagination page={1} totalPages={3} from={1} to={10} total={28} onPageChange={() => {}} />)
    expect(pageButtons()).toEqual(['1', '2', '3'])
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')
  })

  it('collapses long ranges with ellipses around the current page', () => {
    render(<Pagination page={6} totalPages={12} from={51} to={60} total={120} onPageChange={() => {}} />)
    expect(pageButtons()).toEqual(['1', '5', '6', '7', '12'])
    expect(screen.getAllByText('…')).toHaveLength(2)
  })

  it('reports the page the user picks', async () => {
    const onPageChange = vi.fn()
    render(<Pagination page={2} totalPages={3} from={11} to={20} total={28} onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }))
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))
    expect(onPageChange.mock.calls).toEqual([[1], [3]])
  })

  it('renders nothing when there are no results', () => {
    const { container } = render(
      <Pagination page={1} totalPages={1} from={0} to={0} total={0} onPageChange={() => {}} />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})
