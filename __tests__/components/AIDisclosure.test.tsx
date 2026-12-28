import { render, screen, fireEvent } from '@testing-library/react';
import AIDisclosure from '@/components/AIDisclosure';
import AIDisclosureField from '@/components/admin/AIDisclosureField';
import { AI_DISCLOSURE_TEMPLATES } from '@/lib/aiDisclosure';

describe('AIDisclosure', () => {
  it('renders nothing when the article has no disclosure', () => {
    const { container: empty } = render(<AIDisclosure text={null} />);
    expect(empty).toBeEmptyDOMElement();
    const { container: blank } = render(<AIDisclosure text={'  \n\n '} />);
    expect(blank).toBeEmptyDOMElement();
  });

  it('is collapsed by default and splits paragraphs on blank lines', () => {
    const { container } = render(<AIDisclosure text={'First paragraph.\n\nSecond paragraph.'} />);
    const details = container.querySelector('details');
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute('open');
    expect(screen.getByText('How AI was used in this article')).toBeInTheDocument();
    expect(container.querySelectorAll('.ai-disclosure__body p')).toHaveLength(2);
  });
});

describe('AIDisclosureField', () => {
  const revision = AI_DISCLOSURE_TEMPLATES.find(t => t.id === 'revision')!;

  it('fills an empty field with the chosen template', () => {
    const onChange = jest.fn();
    render(<AIDisclosureField value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Insert an AI disclosure template'), { target: { value: 'revision' } });
    expect(onChange).toHaveBeenCalledWith(revision.text);
  });

  it('asks before replacing text that is already there', () => {
    const onChange = jest.fn();
    const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);
    render(<AIDisclosureField value="My own wording" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Insert an AI disclosure template'), { target: { value: 'revision' } });
    expect(confirmSpy).toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    confirmSpy.mockRestore();
  });
});
