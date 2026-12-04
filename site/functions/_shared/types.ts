/** A Worker binding that accepts a request, as a service binding does. */
export interface ServiceBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  /** The qdt-contact sender Worker. Absent until the Pages project binds it. */
  CONTACT_SENDER?: ServiceBinding;
}
