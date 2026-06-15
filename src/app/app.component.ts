import { Component, OnInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  standalone: false
})
export class AppComponent implements OnInit, OnDestroy {
  categorias: { [key: string]: string[] } = {
    'Programación': ['ANGULAR', 'TYPESCRIPT', 'JAVASCRIPT', 'HTML', 'CSS', 'DJANGO'],
    'Animales': ['ELEFANTE', 'JIRAFA', 'MURCIELAGO', 'PINGUINO', 'RINOCERONTE'],
    'Países': ['ARGENTINA', 'COLOMBIA', 'MEXICO', 'ESPAÑA', 'PERU']
  };
  
  niveles = ['Fácil', 'Normal', 'Difícil'];
  nivelSeleccionado = 'Normal';
  categoriaSeleccionada = 'Programación';

  palabraOculta: string = '';
  palabraAdivinar: string[] = [];
  letras: string[] = ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','Ñ','O','P','Q','R','S','T','U','V','W','X','Y','Z'];
  letrasUsadas: string[] = [];
  
  intentos: number = 0;
  maxIntentos: number = 6;
  victoria: boolean = false;
  derrota: boolean = false;
  
  puntajeAcumulado: number = 0;
  tiempoRestante: number = 60;
  intervalo: any;

  dibujosAhorcado: string[] = [
    `\n   +---+\n   |   |\n       |\n       |\n       |\n       |\n =========`,
    `\n   +---+\n   |   |\n   O   |\n       |\n       |\n       |\n =========`,
    `\n   +---+\n   |   |\n   O   |\n   |   |\n       |\n       |\n =========`,
    `\n   +---+\n   |   |\n   O   |\n  /|   |\n       |\n       |\n =========`,
    `\n   +---+\n   |   |\n   O   |\n  /|\\  |\n       |\n       |\n =========`,
    `\n   +---+\n   |   |\n   O   |\n  /|\\  |\n  /    |\n       |\n =========`,
    `\n   +---+\n   |   |\n   O   |\n  /|\\  |\n  / \\  |\n       |\n =========`
  ];

  ngOnInit() {
    this.cargarPuntaje();
    this.iniciarJuego();
  }

  ngOnDestroy() {
    this.detenerTemporizador();
  }

  getCategoriasKeys(): string[] {
    return Object.keys(this.categorias);
  }

  cargarPuntaje() {
    const puntaje = localStorage.getItem('ahorcado_puntaje');
    if (puntaje) {
      this.puntajeAcumulado = parseInt(puntaje, 10);
    }
  }

  guardarPuntaje() {
    localStorage.setItem('ahorcado_puntaje', this.puntajeAcumulado.toString());
  }

  iniciarJuego(): void {
    this.detenerTemporizador();
    const palabras = this.categorias[this.categoriaSeleccionada];
    const indiceAleatorio = Math.floor(Math.random() * palabras.length);
    this.palabraOculta = palabras[indiceAleatorio];
    this.palabraAdivinar = Array(this.palabraOculta.length).fill('_');
    this.letrasUsadas = [];
    this.intentos = 0;
    this.victoria = false;
    this.derrota = false;

    if (this.nivelSeleccionado === 'Fácil') {
      this.tiempoRestante = 90;
      this.maxIntentos = 6;
    } else if (this.nivelSeleccionado === 'Normal') {
      this.tiempoRestante = 60;
      this.maxIntentos = 6;
    } else {
      this.tiempoRestante = 30;
      this.maxIntentos = 5;
    }
    this.iniciarTemporizador();
  }

  iniciarTemporizador() {
    this.intervalo = setInterval(() => {
      if (this.tiempoRestante > 0) {
        this.tiempoRestante--;
      } else {
        this.detenerTemporizador();
        this.derrota = true;
        this.intentos = this.maxIntentos; 
      }
    }, 1000);
  }

  detenerTemporizador() {
    if (this.intervalo) clearInterval(this.intervalo);
  }

  cambiarCategoria(event: any) {
    this.categoriaSeleccionada = event.target.value;
    this.iniciarJuego();
  }

  cambiarNivel(event: any) {
    this.nivelSeleccionado = event.target.value;
    this.iniciarJuego();
  }

  ingresarLetra(letra: string): void {
    if (this.victoria || this.derrota || this.letrasUsadas.includes(letra)) return;

    this.letrasUsadas.push(letra);
    let acierto = false;

    for (let i = 0; i < this.palabraOculta.length; i++) {
      if (this.palabraOculta[i] === letra) {
        this.palabraAdivinar[i] = letra;
        acierto = true;
      }
    }

    if (!acierto) this.intentos++;
    this.verificarEstadoJuego();
  }

  verificarEstadoJuego(): void {
    if (!this.palabraAdivinar.includes('_')) {
      this.victoria = true;
      this.puntajeAcumulado += (this.tiempoRestante + (this.maxIntentos - this.intentos) * 10);
      this.guardarPuntaje();
      this.detenerTemporizador();
    } else if (this.intentos >= this.maxIntentos) {
      this.derrota = true;
      this.puntajeAcumulado = Math.max(0, this.puntajeAcumulado - 10);
      this.guardarPuntaje();
      this.detenerTemporizador();
    }
  }
}