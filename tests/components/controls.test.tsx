/** @jest-environment jsdom */
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, Field, GlassProvider, Meter, Notice, Segmented, Toggle } from '@cv-ai/ui';

test('o seletor expõe a escolha e pode ser alterado pelo teclado', async () => {
  function View() {
    const [active, setActive] = useState<'new' | 'saved'>('new');
    return (
      <Segmented
        label="Lista"
        value={active}
        onChange={setActive}
        options={[
          { label: 'Por ler', value: 'new', count: 48 },
          { label: 'Guardadas', value: 'saved', count: 5 },
        ]}
      />
    );
  }
  const user = userEvent.setup();
  render(<View />);
  expect(screen.getByRole('button', { name: /Por ler/ })).toHaveAttribute('aria-pressed', 'true');
  await user.tab();
  await user.tab();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('button', { name: /Guardadas/ })).toHaveAttribute('aria-pressed', 'true');
});
test('durante uma gravação o botão mantém o nome e impede duplos envios', async () => {
  const save = jest.fn();
  render(
    <GlassProvider>
      <Button busy onClick={save}>
        Guardar
      </Button>
    </GlassProvider>,
  );
  const button = screen.getByRole('button', { name: 'Guardar' });
  expect(button).toHaveAttribute('aria-busy', 'true');
  await userEvent.click(button);
  expect(save).not.toHaveBeenCalled();
});
test('o interruptor tem um estado explícito e uma área de toque na etiqueta', async () => {
  const onChange = jest.fn();
  render(<Toggle label="Fundo" checked={false} onChange={onChange} />);
  await userEvent.click(screen.getByText('Fundo'));
  expect(onChange).toHaveBeenCalledWith(true);
});
test('erros ficam associados ao campo e o alerta apresenta uma ação', async () => {
  const retry = jest.fn();
  render(
    <>
      <Field label="Nome" error="Indica um nome.">
        {(props) => <input {...props} />}
      </Field>
      <Notice error action={<Button onClick={retry}>Repetir</Button>}>
        Não foi possível guardar.
      </Notice>
    </>,
  );
  expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveAccessibleDescription(
    'Indica um nome.',
  );
  expect(screen.getAllByRole('alert')).toHaveLength(2);
  await userEvent.click(screen.getByRole('button', { name: 'Repetir' }));
  expect(retry).toHaveBeenCalledTimes(1);
});
test.each([
  [-2, 0],
  [40, 40],
  [125, 100],
])('o medidor respeita o intervalo com a entrada %i', (value, expected) => {
  render(<Meter label="Progresso" value={value} />);
  expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', String(expected));
});
