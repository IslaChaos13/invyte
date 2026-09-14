exports.up = function(knex) {
  return knex.schema.createTable('event_cohosts', (table) => {
    table.increments('id').primary()

    table
      .integer('event_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('events')
      .onDelete('CASCADE')

    table
      .integer('user_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE')

    table.timestamps(true, true)

    table.unique(['event_id', 'user_id'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('event_cohosts')
}