import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { calcularIdade, somarIntervalo } from '../../utils/datas'
import { calcularDatasDose, calcularStatus, type RegraDose } from './status'

describe('somarIntervalo', () => {
  it('ajusta para o último dia do mês, como o PostgreSQL', () => {
    assert.equal(somarIntervalo('2026-01-31', { meses: 1, dias: 0 }), '2026-02-28')
  })

  it('soma meses e depois dias', () => {
    assert.equal(somarIntervalo('2026-01-15', { meses: 3, dias: 15 }), '2026-04-30')
  })

  it('atravessa a virada do ano', () => {
    assert.equal(somarIntervalo('2026-11-10', { meses: 4, dias: 0 }), '2027-03-10')
  })
})

describe('calcularIdade', () => {
  it('calcula anos, meses e dias', () => {
    assert.deepEqual(calcularIdade('2025-03-20', '2026-11-28'), { anos: 1, meses: 8, dias: 8 })
  })

  it('trata o "empréstimo" de dias do mês anterior', () => {
    assert.deepEqual(calcularIdade('2026-10-30', '2026-11-28'), { anos: 0, meses: 0, dias: 29 })
  })
})

describe('calcularStatus — Rotavírus 1ª dose (criança nascida em 01/07/2026)', () => {
  // mínima 1m15d, recomendada 2m, máxima 3m15d
  const regra: RegraDose = {
    recomendada: { meses: 2, dias: 0 },
    minima: { meses: 1, dias: 15 },
    maxima: { meses: 3, dias: 15 },
    intervaloAnterior: null,
  }
  const datas = calcularDatasDose('2026-07-01', regra, null)

  it('calcula as datas da dose', () => {
    assert.deepEqual(datas, {
      dataMinima: '2026-08-16',
      dataRecomendada: '2026-09-01',
      dataMaxima: '2026-10-16',
    })
  })

  it('PREVISTA antes da idade mínima', () => {
    assert.equal(calcularStatus(datas, '2026-08-10', null), 'PREVISTA')
  })

  it('PENDENTE entre a idade mínima e a recomendada', () => {
    assert.equal(calcularStatus(datas, '2026-08-20', null), 'PENDENTE')
    assert.equal(calcularStatus(datas, '2026-09-01', null), 'PENDENTE')
  })

  it('ATRASADA depois da recomendada, mas antes da máxima', () => {
    assert.equal(calcularStatus(datas, '2026-09-10', null), 'ATRASADA')
  })

  it('PERDIDA depois da idade máxima', () => {
    assert.equal(calcularStatus(datas, '2026-10-20', null), 'PERDIDA')
  })

  it('APLICADA quando existe registro, mesmo após a idade máxima', () => {
    assert.equal(calcularStatus(datas, '2026-10-20', '2026-09-05'), 'APLICADA')
  })
})

describe('calcularDatasDose — intervalo mínimo desde a dose anterior', () => {
  it('empurra as datas quando a dose anterior foi aplicada com atraso', () => {
    const regra: RegraDose = {
      recomendada: { meses: 4, dias: 0 },
      minima: { meses: 0, dias: 72 },
      maxima: null,
      intervaloAnterior: { meses: 0, dias: 30 },
    }
    // Nascida em 01/01/2026; 1ª dose aplicada só em 20/04/2026 (+30 dias = 20/05)
    const datas = calcularDatasDose('2026-01-01', regra, '2026-04-20')
    assert.equal(datas.dataMinima, '2026-05-20')
    assert.equal(datas.dataRecomendada, '2026-05-20')
  })
})
