CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username       VARCHAR(50) UNIQUE NOT NULL,
  email          VARCHAR(100) UNIQUE NOT NULL,
  password_hash  TEXT,
  google_id      VARCHAR(100) UNIQUE,
  avatar_url     TEXT,
  auth_provider  VARCHAR(20) DEFAULT 'local',
  nivel_escalada VARCHAR(10),
  created_at     TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sectores_globales (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  descripcion TEXT,
  lat         DECIMAL(9,6),
  lng         DECIMAL(9,6)
);

CREATE TABLE IF NOT EXISTS sector (
  id               SERIAL PRIMARY KEY,
  sector_global_id INT REFERENCES sectores_globales(id) ON DELETE CASCADE,
  nombre           VARCHAR(100) NOT NULL,
  descripcion      TEXT,
  lat              DECIMAL(9,6),
  lng              DECIMAL(9,6)
);

CREATE TABLE IF NOT EXISTS rutas (
  id           SERIAL PRIMARY KEY,
  sector_id    INT REFERENCES sector(id) ON DELETE CASCADE,
  nombre       VARCHAR(100) NOT NULL,
  grado        VARCHAR(10) NOT NULL,
  tipo         VARCHAR(20) CHECK (tipo IN ('Deportiva','Trad','Boulder')),
  largo_metros INT,
  descripcion  TEXT,
  created_at   TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS registros_ascenso (
  id            SERIAL PRIMARY KEY,
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  ruta_id       INT REFERENCES rutas(id) ON DELETE CASCADE,
  fecha         DATE NOT NULL,
  estilo        VARCHAR(20) CHECK (estilo IN ('Rotpunkt','Flash','Onsight','Intento','A Vue')),
  observaciones TEXT,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Datos del Maule
INSERT INTO sectores_globales (nombre, descripcion, lat, lng) VALUES
  ('Valle de los Cóndores','Sector principal de escalada deportiva',-35.9800,-71.2100),
  ('Armerillo','Zona con rutas de alta dificultad',-35.7200,-71.0400),
  ('El Monje','Boulder y deportiva',-35.5500,-71.3300)
ON CONFLICT DO NOTHING;

INSERT INTO sector (sector_global_id, nombre, descripcion) VALUES
  (1,'La Cárcel','Pared vertical con rutas 6a-7c'),
  (1,'Pared de los Vientos','Desplomes y tufa, 7a en adelante'),
  (2,'Sector Central','Mixto, acceso fácil')
ON CONFLICT DO NOTHING;

INSERT INTO rutas (sector_id, nombre, grado, tipo, largo_metros) VALUES
  (1,'El Prisionero','6b','Deportiva',22),
  (1,'Fuga de Alcatraz','7a','Deportiva',25),
  (1,'Condena Perpetua','7c','Deportiva',30),
  (2,'El Soplador','7a+','Deportiva',18),
  (2,'Tormenta del Sur','7b','Deportiva',20)
ON CONFLICT DO NOTHING;