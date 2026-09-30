exports.up = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.date('end_date').nullable()
  })
}

exports.down = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.dropColumn('end_date')
  })
}