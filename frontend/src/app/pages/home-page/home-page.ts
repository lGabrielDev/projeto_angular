import { Component, OnDestroy, OnInit } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { CabecalhoComponent } from "../../components/cabecalho-component/cabecalho-component";
import { JwtService } from '../../services/jwt-service';
import { ResponsividadeService } from '../../services/responsividade-service';


@Component({
   selector: 'app-home-page',
   imports: [BaseChartDirective, CabecalhoComponent],
   templateUrl: './home-page.html',
   styleUrl: './home-page.css',
})
export class HomePage implements OnInit, OnDestroy {


   //dependencies
   jwtService: JwtService;
   responsividadeService: ResponsividadeService;

   //constructor
   constructor(jwtService: JwtService, responsividadeService: ResponsividadeService) {
      this.jwtService = jwtService;
      this.responsividadeService = responsividadeService;
   }


   // ================================== lifecycle ==================================
   ngOnInit(): void {
      this.responsividadeService.verificarResponsividade();
   }


   ngOnDestroy(): void {

   }

   // ALTERAR E MOVER ISSO PRA UMA SERVICE
   // --------- Dados Gráfico ---------
   // --------- Dados Gráfico ---------
   // 1. O Tipo

   // GRAFICO  BARRA
   dadosGrafico1: ChartData<'bar'> = {
      labels: ['JAN', 'FEV', 'MARC', 'ABR', 'MAI', 'JUN'],
      datasets: [{
         data: [219, 140, 22, 97, 33, 7, 12],
         backgroundColor: '#7c3aed',
         borderRadius: 10
      }]
   };

   configsGrafico1: ChartConfiguration<'bar'>['options'] = {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'x',
      plugins: {
         legend: { display: false }
      },
      scales: {
         x: {
            grid: {
               display: false // Remove as linhas verticais
            },
            border: {
               display: false // Remove a linha da base
            },
            ticks: {
               font: {
                  size: 14,
                  family: 'Poppins',
                  weight: 600
               },
               color: '#64748B',

            }
         },
         y: {
            grid: {
               display: false // Remove as linhas horizontais
            },
            border: {
               display: false // Remove a linha lateral
            },
            ticks: {
               display: false // Mantém os números no eixo Y
            }
         }
      }


   };

   // GRAFICO PIZZA
   dadosGrafico2: ChartData<'pie'> = {
      labels: ['Concluídos', 'Pendentes', 'Cancelados'],
      datasets: [{
         data: [20, 15, 40],
         backgroundColor: [
            '#7c3aed', // Roxo
            '#a78bfa', // Roxo claro
            '#ddd6fe'  // Roxo bem clarinho (estilo monocromático)
         ],
         borderWidth: 0 // Remove as linhas brancas entre as fatias
      }]
   };

   configsGrafico2: ChartConfiguration<'pie'>['options'] = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
         legend: {
            display: true,
            position: 'right',
            labels: {
               usePointStyle: true,
               font: {
                  size: 14,
                  family: 'Poppins',
                  weight: 600
               },
               color: '#64748B'
            }
         }
      }
   };

   // GRAFICO DE LINHA (EVOLUÇÃO)
   dadosGrafico3: ChartData<'line'> = {
      labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'],
      datasets: [{
         data: [0, 19, 13, 0, 22, 30, 28],
         borderColor: '#7c3aed', // Cor da linha (Roxo)
         backgroundColor: 'rgba(124, 58, 237, 0.1)', // Fundo transparente abaixo da linha
         fill: true,       // Preenche a área abaixo da linha
         tension: 0.4,     // Deixa a linha curva (suave)
         pointRadius: 4,   // Tamanho dos pontos
         pointBackgroundColor: '#7c3aed'
      }]
   };

   configsGrafico3: ChartConfiguration<'line'>['options'] = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
         legend: { display: false }
      },
      scales: {
         x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
               font: { family: 'Poppins', size: 14, weight: 600 },
               color: '#64748B'
            }
         },
         y: {
            // No gráfico de linha é legal deixar as linhas horizontais bem clarinhas
            grid: {
               display: false,
               color: '#f1f5f9'
            },
            border: { display: false },
            ticks: {
               display: false, // Mostra os números para referência
               font: { family: 'Poppins', size: 14 },
               color: '#64748B'
            }
         }
      }
   };



}
