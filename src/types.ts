export interface Freezer {
  id: string
  name: string
  position: number
}

export interface Drawer {
  id: string
  freezer_id: string
  name: string
  position: number
}

export interface Item {
  id: string
  drawer_id: string
  name: string
  quantity: number
  updated_at: string
}
