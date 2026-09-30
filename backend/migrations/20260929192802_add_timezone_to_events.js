exports.up = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.string('timezone').notNullable().defaultTo('America/Chicago')
  })
}

exports.down = function(knex) {
  return knex.schema.alterTable('events', (table) => {
    table.dropColumn('timezone')
  })
}