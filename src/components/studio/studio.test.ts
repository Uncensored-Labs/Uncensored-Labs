// @vitest-environment jsdom
import React from 'react';
import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {afterEach,it,expect,vi} from 'vitest';
import {Studio} from './studio';
afterEach(cleanup);
it('requires confirmation for generation and supports cancellation',()=>{const f=vi.spyOn(globalThis,'fetch');render(React.createElement(Studio));fireEvent.change(screen.getByLabelText('Your prompt'),{target:{value:'A forest'}});fireEvent.change(screen.getByLabelText('OpenAI API key'),{target:{value:'sk-example-key'}});fireEvent.click(screen.getByText('Review generation'));expect(screen.getByText('Approve provider billing')).toBeTruthy();expect(f).not.toHaveBeenCalled();fireEvent.click(screen.getByText('Cancel'));expect(screen.queryByText('Approve provider billing')).toBeNull();f.mockRestore();});
