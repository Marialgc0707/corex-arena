
import { create } from 'zustand';
import { useApp } from './store';
import { useShop } from './shop';
import { useMembers } from './members';
import { useLedger } from './ledger';
import { useTrain } from './train';
import { useRate } from './rate';
import { usePhotos, usePromo } from './media';

export type Role = 'coach' | 'propietario' | 'desarrollador';

interface Usuario {
  id: number;
  usuario: string;
  nombre: string;
  rol: Role;
}

interface A {
  ready: boolean;
  email: string | null;
  role: Role;
  err: string;
  init: () => void;
  login: (e: string, p: string) => Promise<void>;
  logout: () => void;
}

const API = '/api';

const aplicarSesion = (usuario: Usuario) => {
  setAuth({
    email: `${usuario.usuario}@corexarena.app`,
    role: usuario.rol,
    ready: true,
    err: ''
  });

  useApp.persist.rehydrate();
  useShop.persist.rehydrate();
  useMembers.getState().load();
  useLedger.persist.rehydrate();
  useTrain.persist.rehydrate();
  usePhotos.persist.rehydrate();
  usePromo.persist.rehydrate();
  useRate.persist.rehydrate();
};

let setAuth: (state: Partial<A>) => void;

export const useAuth = create<A>((set) => {
  setAuth = set;

  return {
    ready: false,
    email: null,
    role: 'coach',
    err: '',

    init: () => {
      fetch(`${API}/me.php`, {
        method: 'GET',
        credentials: 'include'
      })
        .then(async (response) => {
          if (!response.ok) {
            set({ email: null, ready: true });
            return;
          }

          const usuario: Usuario = await response.json();
          aplicarSesion(usuario);
        })
        .catch(() => {
          set({ email: null, ready: true });
        });
    },

    login: async (e, p) => {
      set({ err: '' });

      try {
        const usuario = e.trim().toLowerCase()
          .replace(/@corexarena\.app$/, '');

        const response = await fetch(`${API}/login.php`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            usuario,
            clave: p
          })
        });

        const data = await response.json();

        if (!response.ok) {
          set({
            err: data.error || 'No se pudo iniciar sesión'
          });
          return;
        }

        aplicarSesion(data as Usuario);

      } catch (error) {
        set({
          err: 'No se pudo conectar con el servidor. Verifica que XAMPP esté iniciado.'
        });
      }
    },

    logout: () => {
      fetch(`${API}/logout.php`, {
        method: 'POST',
        credentials: 'include'
      }).finally(() => {
        set({
          email: null,
          role: 'coach',
          err: '',
          ready: true
        });
      });
    }
  };
});
