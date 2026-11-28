// Turning raw Google Sheet rows into "person" objects.

const COLUMNS = ['name', 'photo', 'age', 'country', 'interest', 'net worth'];

export function parseMoney(value) {
  return Number(String(value ?? '').replace(/[^0-9.-]/g, ''));
}

// Brief: Red < $100K, Orange > $100K, Green > $200K.
export function netWorthBand(amount) {
  if (amount > 200000) return 'high';
  if (amount >= 100000) return 'mid';
  return 'low';
}

// The first row is the header. Columns are found by name, so their order does not matter.
export function rowsToPeople(rows) {
  const [header = [], ...body] = rows;
  const names = header.map((h) => String(h).trim().toLowerCase());
  const index = Object.fromEntries(COLUMNS.map((column) => {
    const i = names.indexOf(column);
    if (i === -1) throw new Error(`The sheet has no "${column}" column.`);
    return [column, i];
  }));

  return body
    .filter((row) => row[index.name])
    .map((row) => {
      const cell = (column) => String(row[index[column]] ?? '').trim();
      return {
        name: cell('name'),
        photo: cell('photo'),
        age: cell('age'),
        country: cell('country'),
        interest: cell('interest'),
        netWorthText: cell('net worth'),
        netWorth: parseMoney(cell('net worth')),
      };
    });
}
