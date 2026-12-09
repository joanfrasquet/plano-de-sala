# Plano de sala

Las mesas de un restaurante vistas desde arriba. Mueves la hora y ves quién está sentado y hasta cuándo.

![La sala a las 21:15, con la mesa 2 propuesta para dos personas](capturas/sala.png)

- **Mantel blanco y gente**: ocupada. **Amarillo**: llega alguien en menos de 45 minutos. **Madera**: libre. Hay tantas personas dibujadas como en la reserva.
- Para una reserva nueva propone la mesa más pequeña en la que quepan, para no gastar una de ocho con una pareja. Si prefieres otra, la tocas.
- Si tocas una mesa ocupada puedes cambiar a la gente de sitio o anular la reserva.
- Las barras de abajo son el día entero: cada una es un cuarto de hora.

## Abrirlo

No hay nada que instalar ni compilar, pero necesita un servidor porque usa módulos de JavaScript:

```
python -m http.server
```

## Por dentro

| Archivo | Qué hace |
|---|---|
| `reservas.js` | Las reglas: qué mesa está libre, cuál se propone, cuánto dura |
| `sala.js` | Dónde está cada mesa y un viernes inventado |
| `app.js` | Dibuja la sala y responde a los clics |

Una pareja o un grupo de cuatro tiene la mesa hora y media. A partir de cinco, dos horas.

Las reservas se guardan en el navegador, así que cada dispositivo ve las suyas. Para compartirlas entre varios haría falta un servidor.

## Pruebas

```
node --test
```
