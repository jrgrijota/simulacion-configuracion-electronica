// RETOS de la escena «Configuración electrónica». Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js. Sin álbum.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-configuracion-retos',
    retos: [
        { id: 'gas', txt: 'Llena un átomo hasta un gas noble.', pista: 'Añade electrones de uno en uno hasta que se complete un subnivel p.' },
        { id: '4s3d', txt: 'Mira cómo se llena el 4s antes que el 3d.', pista: 'Desde el argón, añade uno. Prueba con «Paso a paso».' },
        { id: '3p4', txt: 'Encuentra el elemento cuya configuración termina en 3p⁴.', pista: 'Está en el periodo 3.' },
        { id: 'nitro', txt: 'Coloca bien el nitrógeno a la primera en «Colócalos tú».', pista: 'Toca el nitrógeno en la tabla para elegirlo.' },
        { id: 'fe2', txt: 'Forma el ion Fe²⁺ y fíjate en qué electrones salen primero.', pista: 'Elige el hierro y pulsa «− e⁻» dos veces.' },
    ],
});
