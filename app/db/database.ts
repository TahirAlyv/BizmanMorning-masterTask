import * as SQLite from 'expo-sqlite';


let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
    if (!db) {
        db = await SQLite.openDatabaseAsync('bizman.db');

        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS clients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                phone TEXT,
                email TEXT
            );
            `);

        const result = await db.getFirstAsync<{ count: number }>(
            'SELECT COUNT(*) as count FROM clients'
        );



        await db.execAsync(`
         CREATE TABLE IF NOT EXISTS sales (
         id INTEGER PRIMARY KEY AUTOINCREMENT,
         client_id INTEGER,
         amount REAL,
         date TEXT DEFAULT CURRENT_TIMESTAMP,
         FOREIGN KEY(client_id) REFERENCES clients(id)
     );
   `);

      await db.execAsync(`
        INSERT INTO clients (name,phone,email) VALUES 
          ('Hesen Aliyev','0501112233','hesen@example.com'),
          ('Vuqar Memmedov','0502223344','vuqar@example.com'),
          ('Abbas Quliyev','0503334455','abbas@example.com')
      `);

 
      await db.execAsync(`
        INSERT INTO sales (client_id, amount) VALUES
          -- Hesen’in satışları
          (1, 120.50),
          (1, 80.00),
          (1, 45.75), 

          -- Vuqar’ın satışları
          (2, 200.00),
          (2, 150.25),

          -- Abbas’ın satışları
          (3, 300.00),
          (3, 50.00),
          (3, 75.50);
      `);




 
    }
};

export const insertClient = async (name: string, phone: string, email: string, callback: () => void) => {
    await db?.execAsync(`
        INSERT INTO clients (name,phone,email)
        VALUES ("${name}","${phone}","${email}");
        `);

    callback();
};

export const getClients = async (callback: (rows: any[]) => void) => {
    const result = await db?.getAllAsync(`SELECT * FROM clients`);
    callback(result || []);
}


export const getClientsWithSalesDetail = async (callback: (rows: any[]) => void) => {
  if (!db) return callback([]);

  const query = `
    SELECT 
      clients.id,
      clients.name,
      clients.phone,
      clients.email,
      sales.amount
    FROM clients
    LEFT JOIN sales ON clients.id = sales.client_id
    ORDER BY clients.id, sales.id
  `;

  const result = await db?.getAllAsync(query);
  callback(result || []);
};
