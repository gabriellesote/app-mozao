// src/main.jsx
import { render } from 'preact';
import '@fontsource/caveat/600.css';
import './styles.css';
import App from './App.jsx';
import { applyPalette, lastPalette } from './theme.js';
import { keepInputVisible } from './keyboard.js';
import { keyboardOn } from './Teclado.jsx';

keepInputVisible(keyboardOn());
applyPalette(lastPalette()); // já abre na cor da pessoa

render(<App />, document.getElementById('app'));
