#!/usr/bin/env node
/**
 * rallypoint-mcp: the RallyPoint MCP server and a tiny CLI.
 *
 *   rallypoint-mcp                 serve MCP over stdio (what agents run)
 *   rallypoint-mcp check [--peek]  print what changed for your watches
 *   rallypoint-mcp digest <place>  print the two-week digest for a place
 */
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio'
import { PLACES, matchPlace } from '../../src/data/civic'
import { changeLine, digestMarkdown } from './render'
import { checkWatches } from './watches'
import { SERVER_VERSION, clock, createServer } from './server'

async function main(argv: string[]) {
  const [command, ...rest] = argv

  if (command === '--version' || command === '-v') {
    console.log(SERVER_VERSION)
    return
  }

  if (command === '--help' || command === '-h' || command === 'help') {
    console.log(
      [
        'rallypoint-mcp ' + SERVER_VERSION,
        '',
        '  rallypoint-mcp                 serve MCP over stdio',
        '  rallypoint-mcp check [--peek]  what changed for your watches',
        '  rallypoint-mcp digest <place>  two-week digest (' + PLACES.join(', ') + ')',
        '',
        'Watches live in $RALLYPOINT_HOME (default ~/.rallypoint).',
      ].join('\n')
    )
    return
  }

  if (command === 'check') {
    const now = clock()
    const peek = rest.includes('--peek')
    const updates = checkWatches({ peek }, now).filter((update) => update.changes.length)
    const count = updates.reduce((sum, update) => sum + update.changes.length, 0)
    if (!count) {
      if (!rest.includes('--quiet-if-none')) console.log('RallyPoint: no new changes on your watched items.')
      return
    }
    console.log('RallyPoint: ' + count + ' new change' + (count === 1 ? '' : 's') + ' on watched local items (sample data).')
    for (const update of updates) {
      console.log('\n' + update.watch.label + ' (' + update.watch.id + ')')
      for (const change of update.changes) console.log(changeLine(change, now))
    }
    if (peek) console.log('\nAsk your agent to run check_updates to go through them.')
    return
  }

  if (command === 'digest') {
    const place = matchPlace(rest.join(' '))
    if (!place) {
      console.error('Usage: rallypoint-mcp digest <' + PLACES.join(' | ') + '>')
      process.exitCode = 2
      return
    }
    console.log(digestMarkdown(place, clock()))
    return
  }

  if (command && command !== 'serve') {
    console.error('Unknown command "' + command + '". Run rallypoint-mcp --help.')
    process.exitCode = 2
    return
  }

  const server = createServer()
  await server.connect(new StdioServerTransport())
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error)
  process.exit(1)
})
