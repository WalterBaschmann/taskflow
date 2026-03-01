

class Tarea {
  constructor(id, descripcion, fechaLimite = null) {
    this.id = id;
    this.descripcion = descripcion;
    this.estado = "pendiente";
    this.fechaCreacion = new Date();
    this.fechaLimite = fechaLimite;
  }

  cambiarEstado() {
    this.estado =
      this.estado === "pendiente" ? "completada" : "pendiente";
  }
}

class GestorTareas {
  constructor() {
    this.tareas = [];
  }

  agregarTarea(...nuevasTareas) {
    this.tareas = [...this.tareas, ...nuevasTareas];
    guardarEnLocal();
  }

  eliminarTarea(id) {
    this.tareas = this.tareas.filter(t => t.id !== id);
    guardarEnLocal();
  }

  listarTareas() {
    return this.tareas;
  }
}



const gestor = new GestorTareas();
let contadorId = 1;

const form = document.getElementById("formTarea");
const input = document.getElementById("inputTarea");
const lista = document.getElementById("listaTareas");
const notificacion = document.getElementById("notificacion");



const guardarEnLocal = () => {
  localStorage.setItem("tareas", JSON.stringify(gestor.tareas));
};

const cargarDesdeLocal = () => {
  const data = JSON.parse(localStorage.getItem("tareas")) || [];

  gestor.tareas = data.map(
    t => new Tarea(t.id, t.descripcion, t.fechaLimite)
  );

  if (data.length > 0) {
    contadorId = Math.max(...data.map(t => t.id)) + 1;
  }
};



const renderTareas = () => {
  lista.innerHTML = "";

  gestor.listarTareas().forEach(
    ({ id, descripcion, estado, fechaLimite }) => {
      const li = document.createElement("li");

      li.innerHTML = `
        <strong>${descripcion}</strong> 
        - Estado: ${estado}
        <br>
        <small id="contador-${id}"></small>
      `;

      
      li.addEventListener("click", () => {
        const tarea = gestor.tareas.find(t => t.id === id);
        tarea.cambiarEstado();
        guardarEnLocal();
        renderTareas();
      });

      
      li.addEventListener("mouseover", () => {
        li.style.cursor = "pointer";
        li.style.background = "#f0f0f0";
      });

      li.addEventListener("mouseout", () => {
        li.style.background = "transparent";
      });

      
      const btnEliminar = document.createElement("button");
      btnEliminar.textContent = "Eliminar";

      btnEliminar.addEventListener("click", e => {
        e.stopPropagation();
        gestor.eliminarTarea(id);
        renderTareas();
      });

      li.appendChild(btnEliminar);
      lista.appendChild(li);

      
      if (fechaLimite) iniciarContador(id, fechaLimite);
    }
  );
};



form.addEventListener("submit", e => {
  e.preventDefault();

  crearTarea(input.value);
  input.value = "";
});

input.addEventListener("keyup", () => {
  console.log(`Escribiendo: ${input.value}`);
});


const crearTarea = descripcion => {
  setTimeout(() => {
    const fechaLimite = new Date();
    fechaLimite.setSeconds(fechaLimite.getSeconds() + 20);

    const tarea = new Tarea(
      contadorId++,
      descripcion,
      fechaLimite
    );

    gestor.agregarTarea(tarea);
    renderTareas();
    mostrarNotificacion("Tarea agregada correctamente");
  }, 1000);
};

const mostrarNotificacion = mensaje => {
  notificacion.textContent = "";

  setTimeout(() => {
    notificacion.textContent = mensaje;

    setTimeout(() => {
      notificacion.textContent = "";
    }, 2000);
  }, 2000);
};

const iniciarContador = (id, fechaLimite) => {
  const intervalo = setInterval(() => {
    const ahora = new Date();
    const diferencia =
      new Date(fechaLimite) - ahora;

    const elemento = document.getElementById(
      `contador-${id}`
    );

    if (!elemento) {
      clearInterval(intervalo);
      return;
    }

    if (diferencia <= 0) {
      elemento.textContent = "⏰ Tiempo finalizado";
      clearInterval(intervalo);
      return;
    }

    const segundos = Math.floor(
      diferencia / 1000
    );

    elemento.textContent = `Tiempo restante: ${segundos}s`;
  }, 1000);
};


const obtenerTareasAPI = async () => {
  try {
    const response = await fetch(
      "https://jsonplaceholder.typicode.com/todos?_limit=3"
    );

    const data = await response.json();

    data.forEach(({ title }) => {
      const tarea = new Tarea(
        contadorId++,
        title
      );
      gestor.agregarTarea(tarea);
    });

    renderTareas();
  } catch (error) {
    console.error(
      "Error al obtener tareas:",
      error
    );
  }
};

cargarDesdeLocal();
renderTareas();
obtenerTareasAPI();