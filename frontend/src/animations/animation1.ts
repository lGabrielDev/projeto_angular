import { trigger, transition, style, animate } from '@angular/animations';

// Exportamos uma constante com a configuração da animação
export const itemAnimacao = trigger('itemAnim', [
  // Entrada (:enter)
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(-10px)', height: '0px' }),
    animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)', height: '*' }))
  ]),
  
  // Saída (:leave)
  transition(':leave', [
    style({ opacity: 1, transform: 'scale(1)', height: '*' }), // Estado inicial da saída
    animate('300ms ease-in', style({ 
      opacity: 0, 
      transform: 'scale(0.8)', 
      height: '0px', 
      marginBottom: '0px',
      paddingTop: '0px',
      paddingBottom: '0px' 
    }))
  ])
]);